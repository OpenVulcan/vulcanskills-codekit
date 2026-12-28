const os = { win32: 'windows', darwin: 'macos', linux: 'linux' }[process.platform]
export const platform = (os ?? process.platform) + '-' + process.arch
