#!/usr/bin/env bash
# =============================================================================
# flash_factory.sh — Electromation per-unit factory provisioning script
#
# WHAT IT DOES:
#   1. Sources esp-idf + esp-matter environments (same as your normal build)
#   2. Reads factory_data/devices.csv  (run generate_csv.py first)
#   3. Calls esp-matter-mfg-tool to generate a unique fctry NVS blob per row
#   4. For each blob, waits for you to connect the board → flashes fctry only
#      (The main firmware is already on the board from your normal idf.py flash)
#
# USAGE:
#   cd esp-firmware          # must run from here
#   bash flash_factory.sh
#
#   # Or non-interactively if port is fixed:
#   PORT=/dev/cu.usbserial-0001 bash flash_factory.sh
# =============================================================================

set -euo pipefail

# ── Colour helpers ────────────────────────────────────────────────────────────
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'
info()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# ── Paths (relative to esp-firmware/) ────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FACTORY_DIR="$SCRIPT_DIR/factory_data"
DEVICES_CSV="$FACTORY_DIR/devices.csv"
OUT_DIR="$FACTORY_DIR/out"
FCTRY_OFFSET="0x3E0000"   # matches partitions.csv  →  fctry, data, nvs, 0x3E0000, 0x6000
BAUD=921600

# ── Source ESP-IDF + ESP-Matter (same as your normal build command) ────────────
info "Sourcing esp-idf …"
# shellcheck disable=SC1090
source ~/esp-idf/export.sh   >/dev/null 2>&1 || warn "esp-idf export.sh not found at ~/esp-idf — continuing"
info "Sourcing esp-matter …"
# shellcheck disable=SC1090
source ~/esp-matter/export.sh >/dev/null 2>&1 || warn "esp-matter export.sh not found at ~/esp-matter — continuing"

# ── Sanity checks ─────────────────────────────────────────────────────────────
[[ -f "$DEVICES_CSV" ]] || error "devices.csv not found.\n  Run:  python3 factory_data/generate_csv.py"

command -v esptool.py >/dev/null 2>&1 \
  || command -v esptool   >/dev/null 2>&1 \
  || error "esptool.py not found — is esp-idf sourced correctly?"

MFG_TOOL=""
if command -v esp-matter-mfg-tool >/dev/null 2>&1; then
    MFG_TOOL="esp-matter-mfg-tool"
elif [[ -n "${ESP_MATTER_PATH:-}" && -f "$ESP_MATTER_PATH/tools/mfg_tool/mfg_tool.py" ]]; then
    MFG_TOOL="python3 $ESP_MATTER_PATH/tools/mfg_tool/mfg_tool.py"
else
    error "esp-matter-mfg-tool not found.\n  Run:  pip3 install esp-matter-mfg-tool"
fi

# ── Determine serial port ─────────────────────────────────────────────────────
if [[ -z "${PORT:-}" ]]; then
    echo ""
    # Try to auto-detect a connected ESP port
    DETECTED=$(ls /dev/cu.usbserial-* /dev/cu.SLAB_* /dev/ttyUSB* 2>/dev/null | head -1 || true)
    if [[ -n "$DETECTED" ]]; then
        warn "Auto-detected port: $DETECTED"
        read -rp "Use $DETECTED? (Enter to confirm, or type another port): " PORT_INPUT
        PORT="${PORT_INPUT:-$DETECTED}"
    else
        read -rp "Enter ESP serial port (e.g. /dev/cu.usbserial-0001): " PORT
    fi
fi
info "Using port: $PORT"

# ── Generate NVS blobs via mfg_tool ──────────────────────────────────────────
mkdir -p "$OUT_DIR"

info "Generating per-unit NVS blobs from $DEVICES_CSV …"
echo ""

# Read CSV header to get column indices
IFS=',' read -ra HEADER < "$DEVICES_CSV"
get_col() {
    local name="$1"; local i=0
    for col in "${HEADER[@]}"; do
        [[ "$col" == "$name" ]] && echo $i && return
        ((i++))
    done
    echo -1
}

DISC_COL=$(get_col "discriminator")
PASS_COL=$(get_col "passcode")
SN_COL=$(get_col "serial_num")
PL_COL=$(get_col "product_label")
PID_COL=$(get_col "product_id")
VID_COL=$(get_col "vendor_id")

# Collect all blobs to flash (skip header)
BLOBS=()
while IFS=',' read -ra ROW; do
    [[ "${ROW[0]}" == "discriminator" ]] && continue   # skip header if re-read
    DISC="${ROW[$DISC_COL]}"
    PASS="${ROW[$PASS_COL]}"
    SN="${ROW[$SN_COL]}"
    PL="${ROW[$PL_COL]}"
    PID="${ROW[$PID_COL]:-0x8000}"
    VID="${ROW[$VID_COL]:-0xFFF1}"

    UNIT_DIR="$OUT_DIR/$SN"
    BIN_PATH="$UNIT_DIR/${SN}-partition.bin"

    if [[ -f "$BIN_PATH" ]]; then
        warn "  $SN — blob already exists, skipping generation (delete $UNIT_DIR to regenerate)"
    else
        info "  Generating blob for $SN (discriminator=$DISC, passcode=$PASS) …"
        mkdir -p "$UNIT_DIR"

        $MFG_TOOL \
            --passcode    "$PASS" \
            --discriminator "$DISC" \
            --vendor-id   "$VID" \
            --product-id  "$PID" \
            --serial-num  "$SN" \
            --product-label "$PL" \
            --hw-ver      "1" \
            --hw-ver-str  "v1.0" \
            --outdir      "$UNIT_DIR" \
            >/dev/null 2>&1 \
          || warn "  mfg_tool failed for $SN — see above for details"

        # mfg_tool may name the file differently; find it
        FOUND_BIN=$(find "$UNIT_DIR" -name "*-partition.bin" 2>/dev/null | head -1 || true)
        if [[ -n "$FOUND_BIN" && "$FOUND_BIN" != "$BIN_PATH" ]]; then
            mv "$FOUND_BIN" "$BIN_PATH"
        fi
    fi

    [[ -f "$BIN_PATH" ]] && BLOBS+=("$SN|$BIN_PATH") \
      || warn "  No blob found for $SN — it will be skipped during flashing."

done < "$DEVICES_CSV"

echo ""
info "Blob generation complete. ${#BLOBS[@]} unit(s) ready to flash."

# ── Flash loop ────────────────────────────────────────────────────────────────
echo ""
info "=== FLASHING PHASE ==="
info "Only the fctry partition (offset $FCTRY_OFFSET) will be written."
info "Make sure the main firmware is already on each board via  idf.py flash."
echo ""

FLASHED=0
SKIPPED=0

for ENTRY in "${BLOBS[@]}"; do
    SN="${ENTRY%%|*}"
    BIN_PATH="${ENTRY##*|}"

    echo -e "${YELLOW}────────────────────────────────────────────────────────${NC}"
    echo -e "  Next unit: ${GREEN}${SN}${NC}"
    echo -e "  Blob:      $BIN_PATH"
    echo ""
    read -rp "  Connect board, then press [Enter] to flash  (or type 's' to skip, 'q' to quit): " CHOICE
    CHOICE="${CHOICE:-}"

    case "$CHOICE" in
        q|Q) info "Stopped by user. $FLASHED flashed, $SKIPPED skipped."; exit 0 ;;
        s|S) warn "  Skipped $SN."; ((SKIPPED++)); continue ;;
        *)
            info "  Flashing $SN → $PORT …"
            esptool.py \
                --port  "$PORT" \
                --baud  "$BAUD" \
                --before default_reset \
                --after  hard_reset \
                write_flash "$FCTRY_OFFSET" "$BIN_PATH" \
              && { info "  ✅  $SN flashed successfully."; ((FLASHED++)); } \
              || { warn "  ❌  Flash failed for $SN. Check connection and retry."; ((SKIPPED++)); }
            ;;
    esac
    echo ""
done

echo -e "${YELLOW}════════════════════════════════════════════════════════${NC}"
info "Done.  Flashed: $FLASHED   Skipped/Failed: $SKIPPED"
echo ""
info "Onboarding codes are in: $OUT_DIR/<serial>/<serial>-onb_codes.csv"
info "Use the QR/manual code from there to commission each device."
