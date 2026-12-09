include_directories(
	"${PROJECT_SOURCE_DIR}/lib/xtool"
	"${PROJECT_SOURCE_DIR}/lib/renderer/src"
	"${PROJECT_SOURCE_DIR}/lib/glad/include"
)

SET(xgraph_SRCS
	xfont.cpp
	xgraph.cpp
	xbmp.cpp
	xside.cpp
)

if (ANDROID)
	ADD_LIBRARY(xgraph OBJECT ${xgraph_SRCS})
else()
	ADD_LIBRARY(xgraph STATIC ${xgraph_SRCS})
	TARGET_LINK_LIBRARIES(xgraph PUBLIC renderer)
endif()

TARGET_LINK_LIBRARIES(xgraph PUBLIC SDL3::SDL3)
