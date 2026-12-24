if (typeof ZJS == "undefined") {
    ChatLib.chat("§6[ZCore] §cChatTriggers is not supported. Please install ZJS from §7`§b§ohttps://modrinth.com/mod/zjs.§r§7`§c.")
    throw new Error("ZJS is required to run ZCore.")
}

export const versionToInt = (version) => {
    const parts = version.split(".")
    const major = parseInt(parts[0])
    const minor = parseInt(parts[1] ?? 0)
    const patch = parseInt(parts[2] ?? 0)
    return major * 10000 + minor * 100 + patch
}

const _gameVersion = FabricLoader.getInstance()
    .getModContainer("minecraft")
    .orElseThrow()
    .getMetadata()
    .getVersion()
    .getFriendlyString()
export const gameVersionString = _gameVersion
export const gameVersion = versionToInt(_gameVersion.replace(/-.*$/, ""))
