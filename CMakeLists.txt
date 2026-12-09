SET(CMAKE_OSX_DEPLOYMENT_TARGET "10.14" CACHE STRING "Minimum macOS deployment version")
CMAKE_MINIMUM_REQUIRED(VERSION 4.0.0)

# root
PROJECT(vangers)

INCLUDE(CTest)

# modules
SET(RUSTYVANGERS_ROOT "${PROJECT_SOURCE_DIR}/vange-rs")
SET(RUSTYVANGERS_LOCK_PATCH "${PROJECT_SOURCE_DIR}/patches/vange-rs-local-wgpu-lock.patch")
SET(CMAKE_MODULE_PATH ${PROJECT_SOURCE_DIR}/cmake)
include(ExternalDependency)

# options
OPTION(BINARY_SCRIPT "Use binary script for interface" ON)
OPTION(DIAGEN_TEST "Dialog generator and test subsystem" OFF)
# hide optons
OPTION(ACTINT "Actint user interface in road game" ON)

OPTION(FFMPEG "Build with ffmpeg" ON)
OPTION(ENABLE_ASAN "Native: compile and link with AddressSanitizer (Clang/GCC)" OFF)

SET(CMAKE_CONFIGURATION_TYPES "Release;Debug;MinSizeRel;RelWithDebInfo")

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

ADD_DEFINITIONS(-DRV_API_3)

# depends
IF(EMSCRIPTEN)
	ADD_DEFINITIONS(-DEMSCRIPTEN)
	SET(FFMPEG OFF)
	SET(OGG_LIBRARY "-sUSE_OGG=1")
	SET(VORBIS_LIBRARY "-sUSE_VORBIS=1")
	SET(VORBISFILE_LIBRARY "-sUSE_VORBIS=1")
	SET(ZLIB_LIBRARIES "-sUSE_ZLIB=1")
	SET(RUSTYVANGERS_LIBRARY "${RUSTYVANGERS_ROOT}/target/wasm32-unknown-emscripten/release/librusty_vangers.a" CACHE FILEPATH "rusty-vangers Emscripten static library" FORCE)
	ADD_CUSTOM_TARGET(rusty_vangers
		COMMAND ${CMAKE_COMMAND} -DWORKING_DIRECTORY=${RUSTYVANGERS_ROOT} -DPATCH_FILE=${RUSTYVANGERS_LOCK_PATCH} -P ${PROJECT_SOURCE_DIR}/cmake/ApplyGitPatch.cmake
		COMMAND cargo build --manifest-path ${RUSTYVANGERS_ROOT}/Cargo.toml -p rusty-vangers --target wasm32-unknown-emscripten --release --config patch.crates-io.naga.path='${PROJECT_SOURCE_DIR}/wgpu/naga' --config patch.crates-io.wgpu-hal.path='${PROJECT_SOURCE_DIR}/wgpu/wgpu-hal' --config patch.crates-io.wgpu-naga-bridge.path='${PROJECT_SOURCE_DIR}/wgpu/wgpu-naga-bridge' --config patch.crates-io.wgpu-types.path='${PROJECT_SOURCE_DIR}/wgpu/wgpu-types'
		BYPRODUCTS ${RUSTYVANGERS_LIBRARY}
		WORKING_DIRECTORY ${RUSTYVANGERS_ROOT}
		COMMENT "Building rusty-vangers with cargo for wasm32-unknown-emscripten"
		VERBATIM
	)
	# SAFETY: the Emscripten sdl3 port ships sdl3-config.cmake without a version
	# file, so find_package(SDL3 3.2 CONFIG) rejects it. This wrapper adds the version.
	# The sysroot copy of the file exists only after the first build of the port,
	# so the wrapper includes the copy in the Emscripten tree.
	string(REPLACE "/cmake/Modules/Platform/Emscripten.cmake" "/tools/ports/sdl3" EMSCRIPTEN_SDL3_PORT "${CMAKE_TOOLCHAIN_FILE}")
	SET(SDL3_DIR "${CMAKE_BINARY_DIR}/sdl3-config")
	file(WRITE "${SDL3_DIR}/SDL3Config.cmake" "include(\"${EMSCRIPTEN_SDL3_PORT}/sdl3-config.cmake\")\n")
	file(WRITE "${SDL3_DIR}/SDL3ConfigVersion.cmake" "set(PACKAGE_VERSION 3.2)\nset(PACKAGE_VERSION_COMPATIBLE TRUE)\n")
	SET(CLUNK_CMAKE_ARGS -DSDL3_DIR=${SDL3_DIR})
	include(FetchContent)
	FetchContent_Declare(toml11
		GIT_REPOSITORY https://github.com/ToruNiina/toml11.git
		GIT_TAG v4.4.0
	)
	FetchContent_MakeAvailable(toml11)
	add_compile_options(${OGG_LIBRARY} ${VORBIS_LIBRARY} ${ZLIB_LIBRARIES} "-fwasm-exceptions")
ELSE(EMSCRIPTEN)
	FIND_PACKAGE(SDL3_net 3.2 CONFIG REQUIRED)
	FIND_PACKAGE(toml11 4.4...<4.5 CONFIG REQUIRED)
	FIND_PACKAGE(Ogg REQUIRED)
	FIND_PACKAGE(Vorbis REQUIRED)
	FIND_PACKAGE(VorbisFile REQUIRED)
	FIND_PACKAGE(ZLIB REQUIRED)
	SET(RUSTYVANGERS_LIBRARY "${RUSTYVANGERS_ROOT}/target/release/librusty_vangers.a" CACHE FILEPATH "rusty-vangers static library" FORCE)
	ADD_CUSTOM_TARGET(rusty_vangers
			COMMAND ${CMAKE_COMMAND} -DWORKING_DIRECTORY=${RUSTYVANGERS_ROOT} -DPATCH_FILE=${RUSTYVANGERS_LOCK_PATCH} -P ${PROJECT_SOURCE_DIR}/cmake/ApplyGitPatch.cmake
			COMMAND cargo build --manifest-path ${RUSTYVANGERS_ROOT}/Cargo.toml -p rusty-vangers --release --config patch.crates-io.naga.path='${PROJECT_SOURCE_DIR}/wgpu/naga' --config patch.crates-io.wgpu-hal.path='${PROJECT_SOURCE_DIR}/wgpu/wgpu-hal' --config patch.crates-io.wgpu-naga-bridge.path='${PROJECT_SOURCE_DIR}/wgpu/wgpu-naga-bridge' --config patch.crates-io.wgpu-types.path='${PROJECT_SOURCE_DIR}/wgpu/wgpu-types'
			BYPRODUCTS ${RUSTYVANGERS_LIBRARY}
			WORKING_DIRECTORY ${RUSTYVANGERS_ROOT}
			COMMENT "Building rusty-vangers with cargo"
			VERBATIM
	)
ENDIF(EMSCRIPTEN)
FIND_PACKAGE(SDL3 3.2 CONFIG REQUIRED COMPONENTS SDL3)

ExternalDependency(Clunk
	GIT_REPOSITORY https://github.com/stalkerg/clunk.git
	GIT_TAG b52d1fda2237ef9ec81d09664ad2bb3aadd0de68
	TARGET Clunk::Clunk
	CMAKE_ARGS -DWITH_SSE=OFF ${CLUNK_CMAKE_ARGS}
)

IF(FFMPEG)
	FIND_PACKAGE(FFMPEG REQUIRED)
ENDIF(FFMPEG)

set(WINDOWS_RES "${PROJECT_SOURCE_DIR}/vangers.res")

IF(ACTINT)
	ADD_DEFINITIONS(-DACTINT)
ENDIF(ACTINT)

IF(DIAGEN_TEST)
	ADD_DEFINITIONS(-DDIAGEN_TEST)
ENDIF(DIAGEN_TEST)

# globals
INCLUDE_DIRECTORIES(SYSTEM
	${ZLIB_INCLUDE_DIR}
	${FFMPEG_INCLUDE_DIRS}
	${CLUNK_INCLUDE_DIR}
	${OGG_INCLUDE_DIR}
	${VORBIS_INCLUDE_DIR}
	${VORBISFILE_INCLUDE_DIR}
	${STEAM_INCLUDE_DIR}
)

INCLUDE(CheckCXXCompilerFlag)

# For modern MSVC
add_definitions(-D_USE_MATH_DEFINES)

IF(MSVC)
	# The sources contain UTF-8 (Russian) string literals. GCC/clang use UTF-8 as
	# the execution charset by default, so tell MSVC to do the same.
	add_compile_options("$<$<COMPILE_LANGUAGE:C,CXX>:/utf-8>")
	# Report the real __cplusplus value instead of the legacy 199711L.
	add_compile_options("$<$<COMPILE_LANGUAGE:CXX>:/Zc:__cplusplus>")
	# A few translation units (actint, univang) are large enough to exceed the
	# default object file section limit otherwise.
	add_compile_options("$<$<COMPILE_LANGUAGE:CXX>:/bigobj>")
	add_compile_options("$<$<COMPILE_LANGUAGE:C,CXX>:/W3>")
	# Keep the POSIX CRT names (strdup, ...) and the classic CRT functions usable
	# without deprecation noise, and stop windows.h from defining min/max macros.
	add_definitions(-D_CRT_SECURE_NO_WARNINGS)
	add_definitions(-D_CRT_NONSTDC_NO_WARNINGS)
	add_definitions(-DNOMINMAX)
ELSE()
	SET(CMAKE_CXX_FLAGS_DEBUG "-g -Wall -Wextra")
	SET(CMAKE_CXX_FLAGS_RELEASE "${CMAKE_CXX_FLAGS} -Os -ftree-vectorize")
	CHECK_CXX_COMPILER_FLAG("-msse2" HAVE_SIMDSSE)
	IF(HAVE_SIMDSSE)
	  SET(CMAKE_CXX_FLAGS_RELEASE "${CMAKE_CXX_FLAGS_RELEASE} -msse2")
	ENDIF()

	add_compile_options(-Werror=shift-negative-value)
	add_compile_options(-Werror=dangling-else)
	add_compile_options(-Werror=parentheses)
	add_compile_options($<$<COMPILE_LANGUAGE:CXX>:-Werror=delete-non-virtual-dtor>)
	add_compile_options(-Werror=write-strings)
	add_compile_options(-fsigned-char)

	if (CMAKE_CXX_COMPILER_ID STREQUAL "Clang")
		add_compile_options(-Werror=mismatched-new-delete )
	endif()
ENDIF()

IF(ENABLE_ASAN AND NOT EMSCRIPTEN)
	IF(CMAKE_CXX_COMPILER_ID MATCHES "Clang|GNU")
		add_compile_options(-fsanitize=address -fno-omit-frame-pointer)
		add_link_options(-fsanitize=address)
	ELSE()
		message(WARNING "ENABLE_ASAN: only Clang/GNU are wired; skipping for ${CMAKE_CXX_COMPILER_ID}")
	ENDIF()
ENDIF()

IF(WIN32)
	SET(WIN_DBG
		dbghelp
	)
	IF(MSVC)
		# The committed vangers.res was produced by windres as a 32-bit COFF
		# object, which MSVC's x64 linker rejects (LNK1112). The icon is optional,
		# so MSVC builds without an embedded resource for now.
		SET(WINDOWS_RES "")
	ELSE()
		SET(WINDOWS_RES "${PROJECT_SOURCE_DIR}/vangers.res")
	ENDIF()
ENDIF(WIN32)

# Get the current working branch
IF(NOT($ENV{GITHUB_REF_NAME}))
	execute_process(
		COMMAND git rev-parse --abbrev-ref HEAD
		WORKING_DIRECTORY ${CMAKE_SOURCE_DIR}
		OUTPUT_VARIABLE GIT_BRANCH
		COMMAND_ECHO STDOUT
		ECHO_OUTPUT_VARIABLE
		ECHO_ERROR_VARIABLE
		OUTPUT_STRIP_TRAILING_WHITESPACE)
ENDIF()

# Get the latest commit hash
IF(NOT($ENV{GITHUB_SHA}))
	execute_process(
		COMMAND git rev-parse HEAD
		WORKING_DIRECTORY ${CMAKE_SOURCE_DIR}
		OUTPUT_VARIABLE GIT_COMMIT_HASH
		COMMAND_ECHO STDOUT
		ECHO_OUTPUT_VARIABLE
		ECHO_ERROR_VARIABLE
		OUTPUT_STRIP_TRAILING_WHITESPACE)
ENDIF()

# subdirs
ADD_SUBDIRECTORY("src")
ADD_SUBDIRECTORY("lib/glad")
ADD_SUBDIRECTORY("lib/renderer")
ADD_SUBDIRECTORY("lib/xgraph")
ADD_SUBDIRECTORY("lib/xsound")
ADD_SUBDIRECTORY("lib/xtool")

IF(BUILD_TESTING AND NOT ANDROID AND NOT EMSCRIPTEN)
	ADD_SUBDIRECTORY("tests")
ENDIF()
