idf_component_register(SRC_DIRS          "."
                       PRIV_INCLUDE_DIRS  "." "${ESP_MATTER_PATH}/examples/common/utils")

if (CONFIG_ENABLE_SET_CERT_DECLARATION_API)
    target_add_binary_data(${COMPONENT_TARGET} "certification_declaration/certification_declaration.der" BINARY)
endif()

target_compile_options(${COMPONENT_LIB} PRIVATE "-DCHIP_HAVE_CONFIG_H")
target_link_options(${COMPONENT_LIB} PUBLIC "-Wl,-u,_ZN4chip3app8Clusters23OccupancySensingClusterC1ERKNS2_6ConfigE")
target_link_options(${COMPONENT_LIB} PUBLIC "-Wl,-u,_ZN4chip3app8Clusters23OccupancySensingClusterC2ERKNS2_6ConfigE")
target_link_options(${COMPONENT_LIB} PUBLIC "-Wl,-u,_ZN4chip3app8Clusters23OccupancySensingClusterD1Ev")
target_link_options(${COMPONENT_LIB} PUBLIC "-Wl,-u,_ZN4chip3app8Clusters23OccupancySensingClusterD2Ev")
target_link_options(${COMPONENT_LIB} PUBLIC "-Wl,--wrap,_Z50ESPMatterOccupancySensingClusterServerInitCallbackt")
