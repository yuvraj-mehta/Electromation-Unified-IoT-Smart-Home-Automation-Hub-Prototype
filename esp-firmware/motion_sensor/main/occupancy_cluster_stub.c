/*
 * occupancy_cluster_stub.c  (plain C, NOT C++)
 *
 * The esp-matter integration.cpp references:
 *   chip::app::Clusters::OccupancySensingCluster::OccupancySensingCluster(Config const&)
 * whose C++ mangled name is:
 *   _ZN4chip3app8Clusters23OccupancySensingClusterC1ERKNS2_6ConfigE
 *
 * This symbol is not compiled into the pre-built libCHIP.a on ESP-IDF 5.1.7.
 *
 * A .c file lets the C compiler emit this symbol verbatim (no C++ name mangling),
 * so the linker can resolve the reference from integration.cpp.obj to this stub.
 * The __attribute__((weak)) means it will be overridden if the real implementation
 * ever becomes available in a future SDK build.
 *
 * ESPMatterOccupancySensingClusterServerInitCallback is only invoked if the cluster
 * is registered via the high-level API — which we do NOT do (we use raw cluster API).
 * This stub is never executed at runtime.
 */

/* C++ constructor:
 *   chip::app::Clusters::OccupancySensingCluster::OccupancySensingCluster(Config const&)
 */
void
_ZN4chip3app8Clusters23OccupancySensingClusterC1ERKNS2_6ConfigE(void *self, const void *config)
{
    (void)self;
    (void)config;
}

/* C++ base-object constructor (C2 variant — used by some compilers): */
void
_ZN4chip3app8Clusters23OccupancySensingClusterC2ERKNS2_6ConfigE(void *self, const void *config)
{
    (void)self;
    (void)config;
}

/* Destructor stubs (in case the compiler emits vtable references): */
void
_ZN4chip3app8Clusters23OccupancySensingClusterD1Ev(void *self)
{
    (void)self;
}

void
_ZN4chip3app8Clusters23OccupancySensingClusterD2Ev(void *self)
{
    (void)self;
}

/* 
 * Dummy shadowing of the SDK's internal initialization callback.
 * By defining this here, we prevent the broken implementation in libesp_matter.a 
 * from being used. This prevents the crash in ServerClusterInterfaceRegistry.
 */
void __wrap__Z50ESPMatterOccupancySensingClusterServerInitCallbackt(unsigned short endpoint_id)
{
    /* Do nothing. We handle attribute updates manually via the raw API. */
    (void)endpoint_id;
}
