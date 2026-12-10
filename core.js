if (typeof ZJS === "undefined") {
    ChatLib.chat("§6[ZCore] §cChatTriggers is not supported. Please install ZJS from §7`§b§ohttps://modrinth.com/mod/zjs.§r§7`§c.")
    throw new Error("ZJS is required to run ZCore.")
}

export const versionToInt = (version) => {
    const parts = version.split(".").map(n => Number(n))
    const major = parts[0]
    const minor = parts[1] ?? 0
    const patch = parts[2] ?? 0
    return Number(`${major}${String(minor).padStart(2, "0")}${String(patch).padStart(2, "0")}`)
}

const _gameVersion = FabricLoader.getInstance()
    .getModContainer("minecraft")
    .orElseThrow()
    .getMetadata()
    .getVersion()
    .getFriendlyString()
export const gameVersionString = _gameVersion
export const gameVersion = versionToInt(_gameVersion.replace(/-.*$/, ""))
