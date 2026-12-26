import * as ZRenderLib from "../ZRenderLib/index"
import * as ZCoreCore from "./core"
import { fetch } from "../ZRequest/fetch"

export const GetJavaClass = (className) => {
    return Java.type(className)
}

export const KeepOnReload = (name, value) => {
    try {
        return keepOnReload(name, value)
    } catch (e) {
        return value
    }
}

const JavaString = GetJavaClass("java.lang.String")

export const defaultHeaders = {
    "User-Agent": "Mozilla/5.0 (ZJS)",
    "Content-Type": "application/json",
}
const usernameToUUIDLink = "https://api.mojang.com/users/profiles/minecraft"
const uuidToUsernameLink = "https://sessionserver.mojang.com/session/minecraft/profile"

let renderItemTooltipTrigger = null
let _isLoaded = false

export const versionToInt = (version) => ZCoreCore.versionToInt(version)
export const gameVersionString = ZCoreCore.gameVersionString
export const gameVersion = ZCoreCore.gameVersion
export const modulesFolder = ZJS.MODULES_FOLDER_PATH
export const modulesFolderPath = modulesFolder.toString()
export const gameDirectory = FabricLoader.getInstance().getGameDir()
export const gameDirectoryPath = gameDirectory.toString()
export const modsFolder = gameDirectory.resolve("mods")
export const modsFolderPath = modsFolder.toString()
export const configFolder = FabricLoader.getInstance().getConfigDir()
export const configFolderPath = configFolder.toString()

const javaListToArray = (list) => {
    const result = []
    for (let i = 0; i < list.size(); i++) {
        result.push(list.get(i))
    }
    return result
}
const javaListToStringArray = (list) => {
    const result = []
    for (let i = 0; i < list.size(); i++) {
        result.push(`${list.get(i)}`)
    }
    return result
}

const javaToJS = (value) => {
    if (value == null || typeof value != "object") return value
    if (value instanceof java.util.Map) {
        const obj = {}
        const it = value.entrySet().iterator()
        while (it.hasNext()) {
            let entry = it.next()
            obj[entry.getKey()] = javaToJS(entry.getValue())
        }
        return obj
    }
    if (value instanceof java.util.List) {
        const arr = []
        for (let i = 0; i < value.size(); i++) {
            arr.push(javaToJS(value.get(i)))
        }
        return arr
    }
    return value
}

export const GetZCoreKt = () => ZCoreKt
export const GetZItemUtilsKt = () => ZItemUtils
export const GetZTextUtilsKt = () => ZTextUtils
export const GetZFormatUtilsKt = () => ZFormatUtils

function rejectJavaObjects(key, value) {
    if (value && typeof value == "object" && value.getClass != undefined) {
        return "§c§lJAVA_ERROR§r"
    }
    return value
}
export const safeStringify = (obj) => {
    try {
        return JSON.stringify(obj, rejectJavaObjects)
    } catch(e) {
        return "error"
    }
}

export const PrettyNumber = (number, floor = false, decimalPlaces = 0) => {
    return `${ZFormatUtils.prettyNumber(number, !!floor, decimalPlaces | 0)}`
}

const dividerColorList = ["&c", "&6", "&e", "&a", "&b", "&a", "&e", "&6", "&c"]
const dividerCharacters = "0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklm"
const dividerCache = {}
export const GetDivider = (width = -1) => {
    const chatWidth = (width == -1) ? ChatLib.getChatWidth() : width
    if (dividerCache[chatWidth]) return dividerCache[chatWidth]

    const spaceWidth = ZRenderLib.getStringWidth(" ")
    const totalSpaces = Math.floor(chatWidth / spaceWidth)

    const spacesPerSegment = Math.floor(totalSpaces / dividerColorList.length)
    const extraSpaces = totalSpaces % dividerColorList.length

    let divider = ""
    for (let i = 0; i < dividerColorList.length; i++) {
        let segment = dividerColorList[i] + "&m"
        let spaces = spacesPerSegment
        if (i < extraSpaces) {
            spaces++
        }

        for (let j = 0; j < spaces; j++) {
            segment += " "
        }
        divider += segment
    }

    let randomChars = ""
    for (let i = 0; i < 5; i++) {
        randomChars += "§" + dividerCharacters[Math.floor(Math.random() * dividerCharacters.length)]
    }
    divider += randomChars
    return divider
}

export const _ChatDebug = (prefix, ...strings) => ChatLib.chat(prefix + strings.join(" | "))
export const ChatLog = (...strings) => _ChatDebug("&6[&aLOG&6] &r", ...strings)
export const ChatDebug = (...strings) => {
    _ChatDebug("&6[&cDEBUG&6] &r", ...strings)
    console.log(strings.join(" | "))
}
export const ChatMessage = (...strings) => ChatLib.chat(strings.join(" | "))
export const JSONLog = (...strings) => {
    let finalStrings = []
    strings.forEach((str) => {
        finalStrings.push(safeStringify(str))
    })
    ChatLib.chat(finalStrings.join(" | "))
}
export const fixElementaText = (str="") => str.replace("&", "§")

export const GetMapItemFromIndex = (map, index) => map.get([...map.keys()][index])

export const romanToDecimal = (s) => {
    return ZFormatUtils.romanToDecimal(`${s}`)
}
export const decimalToRoman = (num) => {
    return `${ZFormatUtils.decimalToRoman(num | 0)}`
}

export const gzipDecompress = (byteArray) => {
    return ZCoreKt.gzipDecompress(byteArray)
}

export const deflateDecompress = (base64String) => {
    return JSON.parse(ZCoreKt.deflateDecompress(`${base64String}`))
}

export const base64Decode = (str, loop = 1) => {
    return `${ZCoreKt.base64Decode(str, loop | 0)}`
}
export const base64Encode = (str) => {
    return `${ZCoreKt.base64Encode(str)}`
}
export const numberToByte = (n) => {
    return ZCoreKt.numberToByte(n | 0)
}
export const stringToBytes = (str) => {
    return ZCoreKt.stringToBytes(`${str}`)
}
export const bytesToString = (bytes, offset, length) => {
    return `${ZCoreKt.bytesToString(bytes, offset | 0, length | 0)}`
}

export const ReturnZeroIfNaN = (oldNumber) => {
    return oldNumber || 0
}

export const GetCorrectedUnixTimestamp = (timestamp) => {
    if (isNullOrUndefined(timestamp) || timestamp == 0) return -1
    const correctedTimestamp = GetCorrectedTimestamp(timestamp)
    return Math.floor(correctedTimestamp.getTime())
}

export const GetCorrectedTimestamp = (timestamp) => {
    if (parseFloat(timestamp) == timestamp) {
        return new Date(parseFloat(timestamp))
    }
    const shortYearPattern = /^(\d{1,2})\/(\d{1,2})\/(\d{2})\s/
    if (shortYearPattern.test(timestamp)) {
        const fixed = timestamp.replace(shortYearPattern, (_, m, d, y) => {
            const fullYear = 2000 + parseInt(y, 10)
            return `${m}/${d}/${fullYear} `
        })
        return new Date(fixed)
    }

    return new Date(timestamp)
}

export const TimestampFormat = (timestamp) => {
    return DateFormat(GetCorrectedTimestamp(timestamp))
}
// Month Day Hour:Minute PM/AM
export const DateFormat = (date) => {
    return `${ZFormatUtils.formatDate(date.getTime())}`
}

export const getOpenedInventory = () => {
    return ZPlayer.getContainer() || null
}
export const getOpenedInventoryName = () => {
    const name = ZCoreKt.getOpenedInventoryName()
    return name == null ? null : `${name}`
}
export const getItemStackInSlot = (slot, inventory = null) => {
    if (inventory == null) {
        inventory = getOpenedInventory()
    }
    return inventory?.getStackInSlot(slot)?.mcValue || null
}

export const isNullOrUndefined = (item) => {
    return (item == undefined || item == null)
}

export const TimeStringToSeconds = (timeString) => {
    let min = 0
    let sec = 0

    if (timeString.includes("Minutes")) {
        return parseFloat(timeString.split(" Minutes")[0].trim()) * 60
    } else {
        if (timeString.includes("m")) {
            min = parseInt(timeString.split("m")[0])
            if (timeString.includes("s")) {
                sec = parseInt(timeString.split(" ")[1].split("s")[0])
            }
        }
        else {
            sec = parseInt(timeString.split("s")[0])
        }
    }
    return (min * 60) + sec
}

export const UncompactNumber = (abbrNumber) => {
    return ZFormatUtils.uncompactNumber(`${abbrNumber}`)
}

export const CompactNumber = (number) => {
    return `${ZFormatUtils.compactNumber(number)}`
}

// xh xm xs
// export const secondsToTimeString = (seconds) => {
//     let min = Math.floor(seconds/60)
//     let hour = Math.floor(min/60)
//     if (hour > 0) return `${hour}h ${min - (hour * 60)}m ${seconds - ((min - (hour * 60)) * 60)}s`
//     return `${min}m ${seconds - (min * 60)}s`
// }
export const secondsToTimeString = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60
    let timeString = ""

    if (hours > 0) timeString += `${hours}h `

    if (minutes > 0 || hours > 0) timeString += `${minutes}m `

    if (remainingSeconds > 0) timeString += `${remainingSeconds}s`
    return timeString
}

export const repeat = (func, times) => {
    func()
    times && --times && repeat(func, times)
}

export const returnCenteredTextSpaces = (text) => {
    const textWidth = ZRenderLib.getStringWidth(ChatLib.addColor(text))
    const chatWidth = ChatLib.getChatWidth()

    if (textWidth >= chatWidth) {
        return text
    }

    const spaceWidth = (chatWidth - textWidth) / 2
    const spaceBuilder = " ".repeat(parseInt((spaceWidth / ZRenderLib.getStringWidth(" ")).toFixed(0) + 1) - 1)
    return spaceBuilder
}

export const TitleCase = (newMessage) => {
    return `${ZFormatUtils.titleCase(newMessage)}`
}

export const AlternatingCase = (text, firstCharacterUpperCase = true) => {
    let alternatingText = ""
    for (let i = 0; i < text.length; i++) {
        let shouldBeUpper = firstCharacterUpperCase
            ? i % 2 == 0
            : i % 2 != 0
        alternatingText += shouldBeUpper ? text[i].toUpperCase() : text[i].toLowerCase()
    }
    return alternatingText
}

export const rarityColorMap = {
    "COMMON": "&f",
    "UNCOMMON": "&a",
    "RARE": "&9",
    "EPIC": "&5",
    "LEGENDARY": "&6",
    "MYTHIC": "&d",
    "DIVINE": "&b",
    "SPECIAL": "&c",
    "VERY SPECIAL": "&c",
}

export const rarityToColor = (rarity) => {
    return rarityColorMap[rarity] ?? "&f"
}

export const colorToRarity = (colorCode) => {
    if (!colorCode) return null
    const colorCodeU = `${colorCode}`.replace("§", "&").toLowerCase()
    for (let rarity in rarityColorMap) {
        if (rarityColorMap[rarity] == colorCodeU) return rarity
    }
    return null
}

export const isOnHypixel = () => {
    return ZCoreKt.isOnHypixel()
}
export const isOnSkyblock = () => {
    return ZCoreKt.isOnSkyblock()
}

export const colorArray = [
    {"ColorName": "red", "ColorList": [255, 0, 0], "ColorCode": "§c", "RenderColor": ZRenderLib.RED},
    {"ColorName": "green", "ColorList": [0, 255, 0], "ColorCode": "§a", "RenderColor": ZRenderLib.GREEN},
    {"ColorName": "blue", "ColorList": [0, 0, 255], "ColorCode": "§9", "RenderColor": ZRenderLib.BLUE},
    {"ColorName": "yellow", "ColorList": [255, 255, 0], "ColorCode": "§e", "RenderColor": ZRenderLib.YELLOW},
    {"ColorName": "orange", "ColorList": [255, 170, 0], "ColorCode": "§6", "RenderColor": ZRenderLib.GOLD},
    {"ColorName": "aqua", "ColorList": [0, 255, 255], "ColorCode": "§b", "RenderColor": ZRenderLib.AQUA},
    {"ColorName": "cyan", "ColorList": [0, 170, 170], "ColorCode": "§3", "RenderColor": ZRenderLib.DARK_AQUA},
    {"ColorName": "pink", "ColorList": [255, 0, 255], "ColorCode": "§d", "RenderColor": ZRenderLib.LIGHT_PURPLE},
    {"ColorName": "purple", "ColorList": [118, 0, 188], "ColorCode": "§5", "RenderColor": ZRenderLib.DARK_PURPLE},
    {"ColorName": "black", "ColorList": [0, 0, 0], "ColorCode": "§8", "RenderColor": ZRenderLib.BLACK},
    {"ColorName": "gray", "ColorList": [85, 85, 85], "ColorCode": "§7", "RenderColor": ZRenderLib.GRAY},
    {"ColorName": "white", "ColorList": [255, 255, 255], "ColorCode": "§f", "RenderColor": ZRenderLib.WHITE},
]
export const colorStringArray = [
    "§cRed",
    "§aGreen",
    "§9Blue",
    "§eYellow",
    "§bAqua",
    "§dPink",
    "§3Cyan",
    "§5Purple",
    "§8Black",
    "§7Gray",
    "§fWhite",
]

export const GetColorIndexFromName = (colorName) => {
    for (let i = 0; i < colorArray.length; i++) {
        if (colorArray[i].ColorName == colorName) return i
    }
    return -1
}

export const GetColorDataFromIndex = (colorIndex) => {
    return colorArray[colorIndex]
}

export const CapitalizeFirstLetter = (text) => {
    return text.toLowerCase().split("")[0].toUpperCase() + text.substring(1)
}

export const RGBAToLong = (r, g, b, a) => {
    return ((r & 0xFF) << 16) | ((g & 0xFF) << 8) | (b & 0xFF) | ((a & 0xFF) << 24)
}
export const ColorToInt = (r, g, b) => {
    return r * 65536 + g * 256 + b
}

// export const IsStringOrTextComponentEmpty = (value) => {
//     if (typeof value == "string") {
//         return value.trim() == ""
//     } else if (value instanceof TextComponent) {
//         return value.unformattedText.toString().trim() == ""
//     } else if (value instanceof ZTextComponent) {
//         return value.isEmpty()
//     }
//     return false
// }

export const GetUnformattedStringOrTextComponent = (value) => {
    if (typeof value == "string") {
        return ChatLib.removeFormatting(value)
    } else if (value instanceof TextComponent) {
        throw new Error("TextComponent is not supported")
        // return value.unformattedText
    } else if (value instanceof ZTextComponent) {
        return value.getUnformattedText()
    }
    return null
}
export const GetFormattedStringOrTextComponent = (value) => {
    if (typeof value == "string") {
        return value
    } else if (value instanceof TextComponent) {
        throw new Error("TextComponent is not supported")
        // return value.formattedText
    } else if (value instanceof ZTextComponent) {
        return value.getFormattedText()
    }
    return value
}

export const GetUnformattedScoreboardLines = () => {
    return javaListToStringArray(ZCoreKt.getUnformattedScoreboardLines())
}

export const CheckIfOnIslandFromScoreboardLines = (scoreboardLines, islandName) => {
    if (isNullOrUndefined(scoreboardLines)) return false
    return ZCoreKt.checkIfOnIslandFromScoreboardLines(scoreboardLines, `${islandName}`)
}

export const CheckIfOnIsland = (islandName) => {
    return ZCoreKt.checkIfOnIsland(`${islandName}`)
}

export const GetServerPlayerList = () => {
    const playerList = []
    javaListToArray(ZCoreKt.getServerPlayerList()).forEach(entry => {
        playerList.push({
            get playerObject() {
                return new PlayerMP(entry.remotePlayer)
            },
            uuid: `${entry.uuid}`,
            username: `${entry.username}`,
            usernameAndRank: `${entry.usernameAndRank}`,
        })
    })
    return playerList
}

export const NormalizePlayerUUID = (playerUUID) => {
    return `${ZCoreKt.normalizePlayerUUID(playerUUID)}`
}

export const TryReplace = (original, textToReplace, newText, exactOnly = false) => {
    if (exactOnly) return original == textToReplace ? newText : original
    if (original.includes(textToReplace)) {
        original = original.replace(textToReplace, newText)
    }
    return original
}

export const CopyLockedFile = (sourcePathString, destinationPathString) => {
    const sourcePath = Paths.get(sourcePathString).normalize()
    const destinationPath = Paths.get(destinationPathString).normalize()

    const sourceFile = new JavaFile(sourcePath.toString())
    const destFile = new JavaFile(destinationPath.toString())

    let fis = null
    let fos = null
    try {
        fis = new FileInputStream(sourceFile)
        const sourceChannel = fis.getChannel()
        fos = new FileOutputStream(destFile)
        const destChannel = fos.getChannel()
        let count = 0
        let size = sourceChannel.size()

        while (count < size) {
            count += destChannel.transferFrom(
                sourceChannel,
                count,
                size - count,
            )
        }
    } catch (e) {
        ChatDebug("§cError in CopyLockedFile", e, e.stack)
    } finally {
        if (fis) fis.close()
        if (fos) fos.close()
    }
}

export const DeleteLockedFile = (filePathString) => {
    const filePath = Paths.get(filePathString).normalize()
    const file = new JavaFile(filePath.toString())

    if (!file.exists()) return true

    file.setWritable(true, false)

    if (file.delete()) return true

    try {
        Files.delete(filePath)
        return true
    }
    catch (e) { }

    try {
        const fos = new FileOutputStream(file, true)
        fos.close()
    }
    catch (e) { }

    file.deleteOnExit()
    return false
}

export const CopyFolderRecursive = (source, destination, exclusions = []) => {
    const sourcePath = Paths.get(source).normalize()
    const destinationPath = Paths.get(destination).normalize()

    if (!Files.exists(sourcePath)) return

    const fileStream = Files.walk(sourcePath)
    try {
        fileStream.forEach((file) => {
            const relativePath = sourcePath.relativize(file)
            const destFile = destinationPath.resolve(relativePath)
            try {
                for (let i = 0; i < exclusions.length; i++) {
                    let exclusion = exclusions[i]
                    if (file.toString().endsWith(exclusion)) return
                }
                if (Files.isDirectory(file)) {
                    Files.createDirectories(destFile)
                    return
                }
                Files.copy(file, destFile, StandardCopyOption.REPLACE_EXISTING)
            } catch (e) {
                ChatDebug("§cError in CopyFolderRecursive", e, e.stack)
            }
        })
    } finally {
        fileStream.close()
    }
}
export const DeleteFolderRecursive = (folderPathString) => {
    const folderPath = Paths.get(folderPathString).normalize()
    const folder = new JavaFile(folderPath.toString())

    try {
        if (folder.exists()) {
            let hasDeferred = false
            folder.listFiles().forEach((file) => {
                try {
                    if (file.isDirectory()) {
                        const childDeferred = DeleteFolderRecursive(file.getPath())
                        if (childDeferred) {
                            hasDeferred = true
                        }
                    } else if (!file.delete()) {
                        file.deleteOnExit()
                        hasDeferred = true
                    }
                } catch (e) {
                    ChatDebug("§cError #1 in DeleteFolderRecursive", e, e.stack)
                }
            })
            if (hasDeferred || !folder.delete()) {
                folder.deleteOnExit()
                return true
            }
        }
    } catch (e) {
        ChatDebug("§cError #2 in DeleteFolderRecursive", e, e.stack)
    }
    return false
}

export const SplitStringOrTextComponentByNewline = (text) => {
    let lineU = GetUnformattedStringOrTextComponent(text).trim()
    if (lineU == "") {
        return [new ZTextComponent()]
    }

    if (typeof text == "string") {
        return text.split("\n")
    } else if (text instanceof TextComponent) {
        throw new Error("TextComponent is not supported")
        // const list = []
        // ZRenderLib.splitText(text, 512).lines.forEach((line) => {
        //     list.push(new ZTextComponent().withText(line))
        // })
        // return list
    } else if (text instanceof ZTextComponent) {
        const list = []
        ZRenderLib.splitText(text.build(true), 512).lines.forEach((line) => {
            list.push(new ZTextComponent().withTextComponent(new TextComponent(line)))
        })
        return list
    }
    return null
}

export const GetPlayerLevelColor = (playerLevel) => {
    let levelColor = "&7"
    if (playerLevel >= 40) levelColor = "&f"
    if (playerLevel >= 80) levelColor = "&e"
    if (playerLevel >= 120) levelColor = "&a"
    if (playerLevel >= 160) levelColor = "&2"
    if (playerLevel >= 200) levelColor = "&b"
    if (playerLevel >= 240) levelColor = "&3"
    if (playerLevel >= 280) levelColor = "&9"
    if (playerLevel >= 320) levelColor = "&d"
    if (playerLevel >= 360) levelColor = "&5"
    if (playerLevel >= 400) levelColor = "&6"
    if (playerLevel >= 440) levelColor = "&c"
    if (playerLevel >= 480) levelColor = "&4"

    return `${levelColor}${playerLevel}`
}

export const GetClassName = (classObject) => {
    return classObject?.getClass()?.getName() || "ERROR"
}

export const getCustomNBT = (itemStack) => {
    return ZItemUtils.getCustomNBT(itemStack)
}
export const setCustomNBT = (itemStack, nbtData) => {
    ZItemUtils.setCustomData(itemStack, nbtData)
}
export const getTag = (nbtCompound, type, key) => {
    if (type == "byte") {
        return getByteTag(nbtCompound, key)
    } else if (type == "short") {
        return getShortTag(nbtCompound, key)
    } else if (type == "int") {
        return getIntTag(nbtCompound, key)
    } else if (type == "long") {
        return getLongTag(nbtCompound, key)
    } else if (type == "float") {
        return getFloatTag(nbtCompound, key)
    } else if (type == "double") {
        return getDoubleTag(nbtCompound, key)
    } else if (type == "string") {
        return getStringTag(nbtCompound, key)
    } else if (type == "byteArray") {
        return getByteArrayTag(nbtCompound, key)
    } else if (type == "intArray") {
        return getIntArrayTag(nbtCompound, key)
    } else if (type == "longArray") {
        return getLongArrayTag(nbtCompound, key)
    } else if (type == "boolean") {
        return getBooleanTag(nbtCompound, key)
    } else if (type == "compoundTag") {
        return getCompoundTagTag(nbtCompound, key)
    }
    return null
}
export const tagContainsKey = (nbtCompound, key, type = null) => {
    return ZNBT.hasKey(normalizeTag(nbtCompound), key)
}
export const getTagList = (nbtCompound, key, type) => {
    return ZNBT.getList(normalizeTag(nbtCompound), key)
}
export const getTagListCount = (nbtCompound) => {
    return ZNBT.getSize(normalizeTag(nbtCompound))
}
export const getTagListKeys = (nbtCompound) => {
    return ZNBT.getKeys(normalizeTag(nbtCompound))
}
export const getTagListEntries = (nbtCompound) => {
    return ZNBT.getEntries(normalizeTag(nbtCompound))
}
export const getStringTagAt = (nbtCompound, index) => {
    return ZNBT.getStringAt(normalizeTag(nbtCompound), index)
}
export const getCompoundTagAt = (nbtCompound, index) => {
    return ZNBT.getCompoundAt(normalizeTag(nbtCompound), index)
}

export const getByteTag = (nbtCompound, key) => {
    return ZNBT.getByte(normalizeTag(nbtCompound), key)
}
export const getShortTag = (nbtCompound, key) => {
    return ZNBT.getShort(normalizeTag(nbtCompound), key)
}
export const getIntTag = (nbtCompound, key) => {
    return ZNBT.getInteger(normalizeTag(nbtCompound), key)
}
export const getLongTag = (nbtCompound, key) => {
    return ZNBT.getLong(normalizeTag(nbtCompound), key)
}
export const getFloatTag = (nbtCompound, key) => {
    return ZNBT.getFloat(normalizeTag(nbtCompound), key)
}
export const getDoubleTag = (nbtCompound, key) => {
    return ZNBT.getDouble(normalizeTag(nbtCompound), key)
}
export const getStringTag = (nbtCompound, key) => {
    return ZNBT.getString(normalizeTag(nbtCompound), key)
}
export const getByteArrayTag = (nbtCompound, key) => {
    return ZNBT.getByteArray(normalizeTag(nbtCompound), key)
}
export const getIntArrayTag = (nbtCompound, key) => {
    return ZNBT.getIntArray(normalizeTag(nbtCompound), key)
}
export const getLongArrayTag = (nbtCompound, key) => {
    return ZNBT.getLongArray(normalizeTag(nbtCompound), key)
}
export const getBooleanTag = (nbtCompound, key) => {
    return ZNBT.getBoolean(normalizeTag(nbtCompound), key)
}
export const getCompoundTagTag = (nbtCompound, key) => {
    return ZNBT.getTag(normalizeTag(nbtCompound), key)
}

export const setTag = (nbtCompound, type, key, value) => {
    if (type == "byte") {
        return setByteTag(nbtCompound, key, value)
    } else if (type == "short") {
        return setShortTag(nbtCompound, key, value)
    } else if (type == "int") {
        return setIntTag(nbtCompound, key, value)
    } else if (type == "long") {
        return setLongTag(nbtCompound, key, value)
    } else if (type == "float") {
        return setFloatTag(nbtCompound, key, value)
    } else if (type == "double") {
        return setDoubleTag(nbtCompound, key, value)
    } else if (type == "string") {
        return setStringTag(nbtCompound, key, value)
    } else if (type == "byteArray") {
        return setByteArrayTag(nbtCompound, key, value)
    } else if (type == "intArray") {
        return setIntArrayTag(nbtCompound, key, value)
    } else if (type == "longArray") {
        return setLongArrayTag(nbtCompound, key, value)
    } else if (type == "boolean") {
        return setBooleanTag(nbtCompound, key, value)
    } else if (type == "compoundTag") {
        return setCompoundTagTag(nbtCompound, key, value)
    }
    return null
}
export const setByteTag = (nbtCompound, key, value) => {
    return ZNBT.setByte(normalizeTag(nbtCompound), key, value)
}
export const setShortTag = (nbtCompound, key, value) => {
    return ZNBT.setShort(normalizeTag(nbtCompound), key, value)
}
export const setIntTag = (nbtCompound, key, value) => {
    return ZNBT.setInteger(normalizeTag(nbtCompound), key, value)
}
export const setLongTag = (nbtCompound, key, value) => {
    return ZNBT.setLong(normalizeTag(nbtCompound), key, value)
}
export const setFloatTag = (nbtCompound, key, value) => {
    return ZNBT.setFloat(normalizeTag(nbtCompound), key, value)
}
export const setDoubleTag = (nbtCompound, key, value) => {
    return ZNBT.setDouble(normalizeTag(nbtCompound), key, value)
}
export const setStringTag = (nbtCompound, key, value) => {
    return ZNBT.setString(normalizeTag(nbtCompound), key, value)
}
export const setByteArrayTag = (nbtCompound, key, value) => {
    return ZNBT.setByteArray(normalizeTag(nbtCompound), key, value)
}
export const setIntArrayTag = (nbtCompound, key, value) => {
    return ZNBT.setIntArray(normalizeTag(nbtCompound), key, value)
}
export const setLongArrayTag = (nbtCompound, key, value) => {
    return ZNBT.setLongArray(normalizeTag(nbtCompound), key, value)
}
export const setBooleanTag = (nbtCompound, key, value) => {
    return ZNBT.setBoolean(normalizeTag(nbtCompound), key, value)
}
export const setCompoundTagTag = (nbtCompound, key, value) => {
    return ZNBT.setTag(normalizeTag(nbtCompound), key, normalizeTag(value))
}

export const normalizeTag = (value) => {
    return value instanceof NBTBase ? value.toMC() : value
}

export const removeTag = (nbtCompound, key) => {
    return ZNBT.removeKey(normalizeTag(nbtCompound), key)
}

const ktTextToString = (text, formatted) => `${ZTextUtils.getText(text, !!formatted)}`

export const getItemStackName = (itemStack, formatted = true) => {
    return ktTextToString(ZItemUtils.getItemStackName(itemStack), formatted)
}
export const setItemStackName = (itemStack, name) => {
    ZItemUtils.setItemStackName(itemStack, name)
}
export const getItemStackLore = (itemStack, formatted = true) => {
    const itemLore = []
    javaListToArray(ZItemUtils.getItemStackLore(itemStack)).forEach(line => {
        itemLore.push(ktTextToString(line, formatted))
    })
    return itemLore
}
export const getCustomDataNBT = (item) => {
    return ZItemUtils.getCustomData(item)
}

export const getLeatherArmorColorInt = (itemStack) => {
    return ZItemUtils.getLeatherArmorColorInt(itemStack)
}

export const isLeatherArmorType = (itemType) => {
    return ZItemUtils.isLeatherArmorType(itemType == null ? null : `${itemType}`)
}
export const isLeatherArmor = (itemStack) => {
    return ZItemUtils.isLeatherArmor(itemStack)
}
export const getItemStackNBTObject = (itemStack) => {
    return ZItemUtils.getItemStackNBTObject(itemStack)
}
export const convertNBTToNBTObject = (itemNBT) => {
    return ZItemUtils.convertNBTToNBTObject(itemNBT)
}

export const GetValueOfNBTTag = (nbtCompound, key = null) => {
    return ZItemUtils.getValueOfNBTTag(nbtCompound)
}
export const getReadableNBTDump = (tag) => {
    return ZItemUtils.getReadableNBTDump(tag)
}
export const objectToNBTTag = (v) => {
    return ZItemUtils.objectToNBTTag(v)
}

export const getItemStack = (item) => {
    return ZItemUtils.getItemStack(item)
}

export const getItemStackRegistryName = (itemStack) => {
    return `${ZItemUtils.getItemStackRegistryName(itemStack)}`
}

export const getSkullTexture = (tagObject) => {
    const owner = tagObject.SkullOwner
    const textures = owner && owner.Properties && owner.Properties.textures
    const first = textures && textures[0]
    if (!first || !first.Value) return null
    return first.Value
}

export const getCustomNBTTagFromNBTObject = (itemNBTObject, type, key) => {
    if (!itemNBTObject) return null
    if (!itemNBTObject.hasOwnProperty("ExtraAttributes")) return null
    const extraTag = itemNBTObject["ExtraAttributes"]
    if (isNullOrUndefined(extraTag)) return null

    return getTag(extraTag, type, key)
}
export const getCustomNBTTagFromItemStack = (itemStack, type, key) => {
    return getCustomNBTTag(getCustomNBT(itemStack), type, key)
}
export const getCustomNBTTag = (customData, type, key) => {
    if (isNullOrUndefined(customData)) return null
    return getTag(customData, type, key)
}

export const GetNormalizedNewLines = (baseText) => {
    if (isNullOrUndefined(baseText)) return ""
    const compareText = GetUnformattedStringOrTextComponent(baseText)
    if (compareText == "") return ""
    if (compareText.endsWith("\n\n")) {
        return ""
    } else if (compareText.endsWith("\n")) {
        return "\n"
    }
    return "\n\n"
}

export const DrawItemOverlayRectangle = (drawContext, x, y, z, colorList) => {
    drawContext.fill(x, y, x + 16, y + 16, ZRenderLib.getRGBAColor(...colorList).getIntARGB())
}
export const DrawItemOverlayRectangleJavaColor = (drawContext, x, y, z, javaColor) => {
    DrawItemOverlayRectangle(drawContext, x, y, z, [javaColor.getRed(), javaColor.getGreen(), javaColor.getBlue(), javaColor.getAlpha()])
}

export const GetModernEntityClassName = (entity) => {
    return entity.getClassName()
}

export const modernitemIDToRegistryNameMap = javaToJS(ZItemUtils.MODERN_ITEM_ID_TO_REGISTRY_NAME)

export const GetModernitemIDRegistryName = (itemID) => {
    if (`${itemID}`.startsWith("minecraft:")) return `${itemID}`
    return `${ZItemUtils.getModernItemIDRegistryName(itemID)}`
}

export const moveFile = (target, destination, replace) => {
    const targetFile = new JavaFile(target)
    const destinationFile = new JavaFile(destination)
    destinationFile.getParentFile().mkdirs()
    return targetFile.renameTo(destinationFile)
}

export const isModLoaded = (modName) => {
    return ZCoreKt.isModLoaded(`${modName}`)
}
export const getInstalledModList = () => {
    return javaListToStringArray(ZCoreKt.getInstalledModList())
}
export const getInstalledModVersion = (modID) => {
    const version = ZCoreKt.getInstalledModVersion(`${modID}`)
    return version == null ? null : `${version}`
}

export const RunWithLock = (lock, callback) => {
    lock.lock()
    try {
        return callback()
    } finally {
        lock.unlock()
    }
}

const delayedCallbacks = KeepOnReload("delayedCallbacks", Object.create(null))
const delayedCallbacksLock = KeepOnReload("delayedCallbacksLock", new (GetJavaClass("java.util.concurrent.locks.ReentrantLock"))())
const DeleteDelayedCallbackEntry = (id, entry) => {
    RunWithLock(delayedCallbacksLock, () => {
        if (delayedCallbacks[id] == entry) {
            delete delayedCallbacks[id]
        }
    })
}
register("step", () => {
    const now = Date.now()
    const callbackEntries = RunWithLock(delayedCallbacksLock, () => Object.entries(delayedCallbacks))
    callbackEntries.forEach(([id, entry]) => {
        if (!entry || !entry.active || delayedCallbacks[id] != entry) return

        if (now - entry.start >= entry.delay) {
            entry.active = false
            entry.unloadTrigger.unregister()
            try {
                entry.callback()
            } catch (e) {
                ChatDebug(`DelayedCallback ${id} failed`, e, e.stack)
            }
            if (!entry.active) {
                DeleteDelayedCallbackEntry(id, entry)
            }
        }
    })
}).setFps(20)

export const StartDelayedCallback = (id, delayMs, callback) => {
    const entry = {
        start: Date.now(),
        delay: delayMs,
        callback,
        active: true,
    }
    entry.unloadTrigger = register("gameUnload", () => {
        DeleteDelayedCallbackEntry(id, entry)
    })
    const oldEntry = RunWithLock(delayedCallbacksLock, () => {
        const previousEntry = delayedCallbacks[id]
        delayedCallbacks[id] = entry
        return previousEntry
    })
    if (oldEntry) oldEntry.unloadTrigger.unregister()
}
export const DelayedCallbackExists = (id) => {
    const entry = delayedCallbacks[id]
    return !!(entry && entry.active)
}
export const DeleteDelayedCallback = (id) => {
    const entry = delayedCallbacks[id]
    if (!entry) return false
    entry.unloadTrigger.unregister()
    DeleteDelayedCallbackEntry(id, entry)
    return true
}

export const GetExtendedColorString = (hexCode) => {
    const hexCodeU = hexCode.replace(/^#/, "").toLowerCase().padStart(6, "0")

    let finalString = "§#"
    hexCodeU.split("").forEach((code) => {
        finalString += `§${code}`
    })

    if (finalString.length != 14) return hexCode
    return `${finalString}§/${hexCode}`
}

export class ZTextComponent {
    constructor() {
        this.textComponentList = []
    }

    getTextComponentList() {
        return this.textComponentList
    }

    trim() {
        while (this.textComponentList.length > 0) {
            let first = this.textComponentList[0]
            let text = first.text || (first instanceof TextComponent ? first.getText() : "")

            if (!(text == null || text.trim() == "")) break
            this.textComponentList.shift()
        }

        while (this.textComponentList.length > 0) {
            let last = this.textComponentList[this.textComponentList.length - 1]
            let text = last.text || (last instanceof TextComponent ? last.getText() : "")

            if (!(text == null || text.trim() == "")) break
            this.textComponentList.pop()
        }

        return this
    }

    withText(...args) { return this.addText(...args) }
    addText(text, color = null, clickEvent = null, hoverEvent = null) {
        if (typeof text == "string") {
            this.addTextObject({
                text: text,
                color: color,
                clickEvent: clickEvent,
                hoverEvent: hoverEvent,
            })
        } else if (text instanceof ZTextComponent) {
            this.addZTextComponent(text)
        } else {
            throw new Error(`Text must be a string | got "${typeof text}"`)
        }
        return this
    }
    withTextList(...args) { return this.addTextList(...args) }
    addTextList(textList) {
        textList.forEach(text => {
            this.addText(text)
        })
        return this
    }

    withNewlineTextList(...args) { return this.addNewlineTextList(...args) }
    addNewlineTextList(textList) {
        textList.forEach(text => {
            this.addText(`\n${text}`)
        })
        return this
    }

    withTextObject(...args) { return this.addTextObject(...args) }
    addTextObject(textObject) {
        if (!textObject.hasOwnProperty("text")) {
            throw new Error("Text object must have a 'text' property.")
        }
        if (textObject.text == null || textObject.text == "") {
            return this
        }
        this.textComponentList.push(textObject)
        return this
    }
    withTextObjectList(...args) { return this.addTextObjectList(...args) }
    addTextObjectList(textObjectList) {
        if (!Array.isArray(textObjectList)) {
            throw new Error("Text object list must be an array | got " + typeof textObjectList)
        }
        textObjectList.forEach(textObject => {
            this.addTextObject(textObject)
        })
        return this
    }

    withZTextComponent(...args) { return this.addZTextComponent(...args) }
    addZTextComponent(zTextComponent) {
        if (!(zTextComponent instanceof ZTextComponent)) {
            throw new Error("Argument must be an instance of ZTextComponent.")
        }
        zTextComponent.getTextComponentList().forEach(component => {
            if (component instanceof TextComponent) {
                this.addTextComponent(component)
                return
            }
            this.addTextObject(component)
        })
        return this
    }

    withTextComponent(...args) { return this.addTextComponent(...args) }
    addTextComponent(textComponent) {
        if (!(textComponent instanceof TextComponent)) {
            throw new Error("Argument must be an instance of TextComponent.")
        }
        this.textComponentList.push(textComponent)
        return this
    }

    setClick(clickEvent) {
        this.textComponentList.forEach(component => {
            component["clickEvent"] = clickEvent
        })
        return this
    }

    setHover(hoverEvent) {
        this.textComponentList.forEach(component => {
            component["hoverEvent"] = hoverEvent
        })
        return this
    }

    build() {
        try {
            let textComponent = new TextComponent("")
            this.textComponentList.forEach(component => {
                try {
                    if (component instanceof TextComponent) {
                        textComponent = textComponent.withText(component)
                        return
                    }
                    if (component.color == null && component.clickEvent == null && component.hoverEvent == null) {
                        textComponent = textComponent.withText(component.text)
                        return
                    }
                    textComponent = textComponent.withText(component)
                } catch (e) {
                    ChatMessage("ZTextComponent add component error:", e)
                    console.log(`ZTextComponent add component error: ${e} | ${e.stack}`)
                }
            })
            return textComponent
        } catch (e) {
            ChatMessage("ZTextComponent build error:", e)
            console.log(`ZTextComponent build error: ${e} | ${e.stack}`)
        }
        return null
    }

    getUnformattedText() {
        return this.build().unformattedText
    }
    getFormattedText() {
        return this.build().formattedText
    }
    isEmpty() {
        return this.textComponentList.length == 0
    }
    chat() {
        return this.build()?.chat()
    }
}

export class LRUCacheMap {
    constructor(capacity) {
        this.capacity = capacity
        this.cache = new ZLRUCacheMap(capacity)
    }
    has(key) {
        return this.cache.has(key)
    }
    get(key) {
        return this.cache.get(key)
    }
    put(key, value) {
        this.cache.put(key, value)
    }
    clear() {
        this.cache.clear()
    }
    size() {
        return this.cache.size()
    }
}
export class LRUCacheList {
    constructor(capacity) {
        this.capacity = capacity
        this.cache = new Set()
    }
    has(key) {
        return this.cache.has(key)
    }
    getFirst() {
        return this.cache.values().next().value
    }
    get(key) {
        if (!this.cache.has(key)) return false
        this.add(key)
        return true
    }
    delete(key) {
        return this.cache.delete(key)
    }
    add(key) {
        if (this.cache.has(key)) {
            this.cache.delete(key)
        }
        this.cache.add(key)

        if (this.cache.size > this.capacity) {
            this.cache.delete(this.getFirst())
        }
    }
    clear() {
        this.cache.clear()
    }
    size() {
        return this.cache.size
    }
}

export const RegisterReloadSave = (callback) => {
    try {
        register("beforeReload", callback)
    } catch (e) { }
}

const pathSymbol = KeepOnReload("pathSymbol", Symbol("path"))
export class DataObject {
    constructor(moduleName, defaultObject = {}, filePath = ".data.json") {
        this[pathSymbol] = `${modulesFolderPath}/${moduleName}/${filePath}`
        Object.assign(this, defaultObject, ReadJSONFile(this[pathSymbol]) || {})
    }

    save() {
        WriteFileAtomic(this[pathSymbol], JSON.stringify(this, null, 4))
    }

    autosave(interval = 5) {
        register("step", () => this.save()).setDelay(60 * interval)
        register("gameUnload", () => this.save())
        RegisterReloadSave(() => this.save())
    }
}

const javaSetToSet = (set) => {
    const result = new Set()
    const it = set.iterator()
    while (it.hasNext()) {
        result.add(`${it.next()}`)
    }
    return result
}
export const helmetNames = javaSetToSet(ZItemUtils.HELMET_NAMES)
export const chestplateNames = javaSetToSet(ZItemUtils.CHESTPLATE_NAMES)
export const leggingsNames = javaSetToSet(ZItemUtils.LEGGINGS_NAMES)
export const bootsNames = javaSetToSet(ZItemUtils.BOOTS_NAMES)
export const leatherArmorNames = javaSetToSet(ZItemUtils.LEATHER_ARMOR_NAMES)

export const GetArmorType = (itemName) => {
    const type = ZItemUtils.getArmorType(itemName == null ? null : `${itemName}`)
    return type == null ? null : `${type}`
}

export const GetArmorIndex = (armorType) => {
    return ZItemUtils.getArmorIndex(armorType == null ? null : `${armorType}`)
}

export const buildModernCommand = (commandName, commandBody, aliases = []) => {
    const commandNode = Commands.buildCommand(commandName, commandBody)
    commandNode.register()
    aliases.forEach(alias => {
        Commands.buildCommand(alias, () => {
            Commands.redirect(commandNode)
        }).register()
    })
}

export const registerNewCommand = (commandName, commandBody, aliases = []) => {
    const nonDuplicateAliases = new Set(aliases)
    if (nonDuplicateAliases.size != aliases.length) {
        ChatMessage(`Duplicate aliases found for command "${commandName}": ${aliases.join(", ")}`)
        return
    }

    buildModernCommand(commandName, commandBody, aliases)
}

const cLiteral = Commands.literal
const cArgument = Commands.argument
const cString = Commands.string
const cExec = Commands.exec
const cBool = Commands.bool
const cInteger = Commands.integer
const cGreedyString = Commands.greedyString
const cSuggests = Commands.suggests

export const createCommandLiteral = (commands, subcommandName) => {
    const cmd = commands[subcommandName]
    cLiteral(subcommandName, () => {
        if (cmd.args.length == 0) {
            cExec(() => {
                cmd.handler()
            })
            return
        }

        const firstOptionalIndex = cmd.args.findIndex(arg => arg.optional)
        const optionalFromIndex = firstOptionalIndex == -1 ? Infinity : firstOptionalIndex
        const buildArguments = (argIndex) => {
            if (argIndex >= cmd.args.length) {
                cExec((context) => {
                    const argValues = cmd.args.map(arg => context[arg.name])
                    cmd.handler(...argValues)
                })
                return
            }

            const arg = cmd.args[argIndex]
            const isOptional = argIndex >= optionalFromIndex
            cArgument(arg.name, arg.type(), () => {
                if (arg.suggests && cSuggests) {
                    cSuggests((context, builder) => arg.suggests(context, builder))
                }
                buildArguments(argIndex + 1)
            })

            if (isOptional) {
                cExec((context) => {
                    const argValues = cmd.args.slice(0, argIndex).map(arg => context[arg.name])
                    cmd.handler(...argValues)
                })
            }
        }
        buildArguments(0)
    })
}
export const createCommandHandler = (commands, subcommand, ...args) => {
    if (!subcommand) {
        if (commands.hasOwnProperty("_defaultNoInput")) {
            commands._defaultNoInput.handler()
        }
        return
    }

    const cmd = commands[subcommand]
    if (cmd) {
        cmd.handler(...args)
        return
    }
    if (!commands.hasOwnProperty("_defaultWithInput")) return
    commands._defaultWithInput.handler(...args)
}

export const GetTextWithBackgroundData = (textList, colorList) => {
    if (isNullOrUndefined(colorList)) {
        colorList = [30, 30, 30, 127]
    }

    let longestLength = 0
    let lineList = []
    const lineIndexList = []
    textList.forEach((line, index) => {
        let lineU = GetUnformattedStringOrTextComponent(line).trim()
        if (lineU == "") {
            lineList.push(line)
            lineIndexList.push(index)
            return
        }

        SplitStringOrTextComponentByNewline(line).forEach(splitLine => {
            lineList.push(splitLine)
            lineIndexList.push(index)
        })
    })

    lineList.forEach((line) => {
        let width = ZRenderLib.getStringWidth(GetUnformattedStringOrTextComponent(line))
        longestLength = Math.max(longestLength, width)
    })
    longestLength += 6.5

    const divider = GetDivider(longestLength - ZRenderLib.getStringWidth("  "))
    const finalTextComponent = new ZTextComponent()
    lineList.forEach((line) => {
        let lineU = GetUnformattedStringOrTextComponent(line).trim()
        if (lineU == "_-_divider") {
            finalTextComponent.withText("\n" + divider)
            return
        }

        if (!finalTextComponent.isEmpty()) {
            finalTextComponent.withText("\n")
        }

        if (line instanceof ZTextComponent) {
            finalTextComponent.withZTextComponent(line)
        } else {
            finalTextComponent.withText(line)
        }
    })

    const height = (lineList.length * 9) + (2.5 * 2)
    let builtText = null
    return {
        zTextComponent: finalTextComponent,
        backgroundColorList: colorList,
        width: longestLength,
        height,
        cornerRadius: 5,
        getLineIndex: (y) => lineIndexList[Math.floor((y - 3.5) / 9)] ?? -1,
        draw: (drawContext) => {
            if (builtText == null) {
                builtText = finalTextComponent.build()
            }
            ZRenderLib.drawRoundedRect(drawContext, 0, 0, longestLength, height, 5, colorList, ZRenderLib.FlattenRoundedRectCorner.NONE, 16)
            ZRenderLib.drawGUIText(drawContext, builtText, 3.5, 3.5, ZRenderLib.WHITE, 1, false, true, 512)
        },
    }
}
export const DrawTextWithBackground = (drawContext, text, startX, startY, zOffset, backgroundWidth, backgroundHeight, scale, backgroundColorList) => {
    const { width: rawWidth, height: rawHeight } = ZRenderLib.getScreenSize()

    const scaledWidth = backgroundWidth * scale
    const scaledHeight = backgroundHeight * scale

    startX = Math.max(0, Math.min(startX, rawWidth - scaledWidth))
    startY = Math.max(0, Math.min(startY, rawHeight - scaledHeight))

    ZRenderLib.drawRoundedRect(drawContext, startX, startY, scaledWidth, scaledHeight, 5, backgroundColorList, ZRenderLib.FlattenRoundedRectCorner.NONE, 16)
    ZRenderLib.drawGUIText(drawContext, text, startX + 3.5, startY + 3.5, ZRenderLib.WHITE, scale, false, true, 512)
}
const registeredNotifications = KeepOnReload("registeredNotifications", { registered: {}, sortedKeys: [], lastDrawn: null })
export const RegisterNotification = (notificationKey, textList, options = {}) => {
    const notificationData = {
        textList,
        durationSeconds: options.durationSeconds ?? 5,
        startX: options.startX ?? 100,
        startY: options.startY ?? 100,
        zOffset: options.zOffset ?? 0,
        heightOffset: options.heightOffset ?? 0,
        widthOffset: options.widthOffset ?? 0,
        scale: options.scale ?? 1,
        priority: options.priority ?? 0,
        drawFunction: options.drawFunction ?? null,
        centered: options.centered ?? false,
        expirySound: options.expirySound ?? null,
        cachedData: null,
    }
    if (notificationData.durationSeconds != -1) {
        notificationData.endingTime = Date.now() + (notificationData.durationSeconds * 1000)
    } else {
        notificationData.endingTime = null
    }
    notificationData.unloadTrigger = register("gameUnload", () => {
        if (registeredNotifications.registered[notificationKey] == notificationData) {
            DeleteNotification(notificationKey)
        }
    })
    const oldNotificationData = registeredNotifications.registered[notificationKey]
    registeredNotifications.registered[notificationKey] = notificationData
    if (oldNotificationData) oldNotificationData.unloadTrigger.unregister()
    registeredNotifications.sortedKeys = Object.keys(registeredNotifications.registered).sort((a, b) => registeredNotifications.registered[b].priority - registeredNotifications.registered[a].priority)
}
export const IsNotificationRegistered = (notificationKey) => {
    return !!registeredNotifications.registered[notificationKey]
}
export const DeleteNotification = (notificationKey) => {
    if (!registeredNotifications.registered[notificationKey]) return false
    registeredNotifications.registered[notificationKey].unloadTrigger.unregister()
    delete registeredNotifications.registered[notificationKey]
    if (registeredNotifications.lastDrawn == notificationKey) {
        registeredNotifications.lastDrawn = null
    }
    registeredNotifications.sortedKeys = Object.keys(registeredNotifications.registered).sort((a, b) => registeredNotifications.registered[b].priority - registeredNotifications.registered[a].priority)
    return true
}
export const UpdateNotificationData = (notificationKey, newTextList, newOptions = {}) => {
    if (!registeredNotifications.registered[notificationKey]) return false
    registeredNotifications.registered[notificationKey].textList = newTextList
    registeredNotifications.registered[notificationKey].durationSeconds = newOptions.durationSeconds ?? registeredNotifications.registered[notificationKey].durationSeconds
    if (newOptions.durationSeconds != null) {
        registeredNotifications.registered[notificationKey].endingTime = newOptions.durationSeconds == -1 ? null : Date.now() + (newOptions.durationSeconds * 1000)
    }
    registeredNotifications.registered[notificationKey].startX = newOptions.startX ?? registeredNotifications.registered[notificationKey].startX
    registeredNotifications.registered[notificationKey].startY = newOptions.startY ?? registeredNotifications.registered[notificationKey].startY
    registeredNotifications.registered[notificationKey].zOffset = newOptions.zOffset ?? registeredNotifications.registered[notificationKey].zOffset
    registeredNotifications.registered[notificationKey].heightOffset = newOptions.heightOffset ?? registeredNotifications.registered[notificationKey].heightOffset
    registeredNotifications.registered[notificationKey].widthOffset = newOptions.widthOffset ?? registeredNotifications.registered[notificationKey].widthOffset
    registeredNotifications.registered[notificationKey].scale = newOptions.scale ?? registeredNotifications.registered[notificationKey].scale
    registeredNotifications.registered[notificationKey].priority = newOptions.priority ?? registeredNotifications.registered[notificationKey].priority
    registeredNotifications.registered[notificationKey].drawFunction = newOptions.drawFunction ?? registeredNotifications.registered[notificationKey].drawFunction
    registeredNotifications.registered[notificationKey].centered = newOptions.centered ?? registeredNotifications.registered[notificationKey].centered
    registeredNotifications.registered[notificationKey].expirySound = newOptions.expirySound ?? registeredNotifications.registered[notificationKey].expirySound
    registeredNotifications.registered[notificationKey].cachedData = null
    return true
}
export const GetCachedNotificationData = (notificationKey) => {
    if (!registeredNotifications.registered[notificationKey]) return null
    if (!registeredNotifications.registered[notificationKey].cachedData) {
        return SetCachedNotificationData(notificationKey, registeredNotifications.registered[notificationKey])
    }
    return registeredNotifications.registered[notificationKey].cachedData
}
export const SetCachedNotificationData = (notificationKey, notificationData) => {
    const textWithBackgroundData = GetTextWithBackgroundData(notificationData.textList)
    const cachedData = {
        endingTime: notificationData.endingTime,
        x: notificationData.startX + notificationData.widthOffset + 2,
        y: notificationData.startY + notificationData.heightOffset + 2,
        width: textWithBackgroundData.width + notificationData.widthOffset,
        height: textWithBackgroundData.height + notificationData.heightOffset,
        builtTextComponent: textWithBackgroundData.zTextComponent.build(),
        backgroundColorList: textWithBackgroundData.backgroundColorList,
        scale: notificationData.scale,
        drawFunction: notificationData.drawFunction,
        centered: notificationData.centered,
        expirySound: notificationData.expirySound,
    }
    registeredNotifications.registered[notificationKey].cachedData = cachedData
    return cachedData
}

export const TryDrawNotifications = (drawContext, partialTicks) => {
    let needsResort = false
    registeredNotifications.sortedKeys.forEach((notificationKey) => {
        const notificationData = registeredNotifications.registered[notificationKey]
        if (!notificationData) return

        let cachedData = GetCachedNotificationData(notificationKey)
        if (cachedData.endingTime != null && Date.now() >= cachedData.endingTime) {
            if (cachedData.expirySound) {
                PlaySound(cachedData.expirySound)
            }
            notificationData.unloadTrigger.unregister()
            delete registeredNotifications.registered[notificationKey]
            needsResort = true
            registeredNotifications.lastDrawn = null
            return
        }
        if (registeredNotifications.lastDrawn && registeredNotifications.lastDrawn != notificationKey) return
        registeredNotifications.lastDrawn = notificationKey

        if (cachedData.drawFunction) {
            cachedData.drawFunction(drawContext, cachedData)
            return
        }

        let x = cachedData.x
        let y = cachedData.y
        if (cachedData.centered) {
            const screenSize = ZRenderLib.getScreenSize()
            const width = cachedData.width
            const height = cachedData.height
            const scale = cachedData.scale
            const midX = screenSize.width / 2
            x = midX - (width * scale) / 2
            y = screenSize.height * 3 / 4 - (height * scale) / 2
        }
        DrawTextWithBackground(
            drawContext,
            cachedData.builtTextComponent,
            x,
            y,
            notificationData.zOffset,
            cachedData.width,
            cachedData.height,
            notificationData.scale,
            cachedData.backgroundColorList,
        )
    })

    if (!needsResort) return
    registeredNotifications.sortedKeys = Object.keys(registeredNotifications.registered).sort((a, b) => registeredNotifications.registered[b].priority - registeredNotifications.registered[a].priority)
}

register("RenderHudOverlay", (drawContext, partialTicks) => {
    TryDrawNotifications(drawContext, partialTicks)
})

export const PlaySound = (soundName, volume = 1, pitch = 1) => {
    new ZSound({
        source: soundName,
        volume: volume,
        pitch: pitch,
    }).play()
}

export const DownloadFileFromUrl = (fileLink, outputFileName, outputFolder, callback = null) => {
    try {
        let url = new JavaURL(fileLink)
        let http = url.openConnection()
        http.setConnectTimeout(10 * 1000)
        http.setReadTimeout(30 * 1000)
        http.setRequestProperty("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36")
        let header = http.getHeaderFields()

        while (isRedirected(header)) {
            url = header.get("Location").get(0)
            url = new JavaURL(url)
            http = url.openConnection()
            http.setConnectTimeout(10 * 1000)
            http.setReadTimeout(30 * 1000)
            header = http.getHeaderFields()
        }

        const buffer = JavaArray.newInstance(Byte.TYPE, 4096)
        const inputStream = http.getInputStream()
        const folder = new JavaFile(outputFolder)
        if (!folder.exists()) {
            folder.mkdirs()
        }

        let fileOutputStream = null
        try {
            fileOutputStream = new FileOutputStream(outputFolder + "/" + outputFileName)
            let n = -1
            while ((n = inputStream.read(buffer)) != -1) {
                fileOutputStream.write(buffer, 0, n)
            }
        } finally {
            if (inputStream) inputStream.close()
            if (fileOutputStream) fileOutputStream.close()
            if (http) http.disconnect()
        }
        if (callback) callback()
    } catch (e) {
        ChatDebug(`&cError in DownloadFileFromUrl: ${e}`)
    }
}
function isRedirected(headerList) {
    for (let i = 0; i < headerList.size(); i++) {
        let header = headerList.get(i)
        if (header != null && (header.contains(" 301 ") || header.contains(" 302 "))) return true
    }
    return false
}

export const GetMatchingFilesInDirectory = (directory, patternFunction) => {
    const allFiles = GetAllFilesInDirectory(directory)
    const matchingFiles = []
    allFiles.forEach((file) => {
        if (patternFunction(file.getFileName().toString())) {
            matchingFiles.push(file)
        }
    })
    return matchingFiles
}
export const GetAllFilesInDirectory = (directory) => {
    const dir = Paths.get(directory)
    if (!Files.exists(dir) || !Files.isDirectory(dir)) return []

    const allFiles = []
    const fileStream = Files.walk(dir)
    try {
        fileStream.forEach((path) => {
            allFiles.push(path)
        })
    } finally {
        fileStream.close()
    }

    return allFiles
}

export const isNumberAscending = (number) => {
    const str = number.toString()
    if (str.length < 2) return false
    for (let i = 1; i < str.length; i++) {
        let prev = parseInt(str[i - 1])
        let curr = parseInt(str[i])
        if (curr != prev + 1) return false
    }
    return true
}

export const isNumberDescending = (number) => {
    const str = number.toString()
    if (str.length < 2) return false
    for (let i = 1; i < str.length; i++) {
        let prev = parseInt(str[i - 1])
        let curr = parseInt(str[i])
        if (curr != prev - 1) return false
    }
    return true
}

export const listToLower = (list) => {
    const result = []
    list.forEach(item => {
        result.push(item.toLowerCase())
    })
    return result
}
export const listToUpper = (list) => {
    const result = []
    list.forEach(item => {
        result.push(item.toUpperCase())
    })
    return result
}

export const removeNullMapValues = (obj = {}) => {
    const result = {}
    for (let key in obj) {
        if (obj[key] != null) {
            result[key] = obj[key]
        }
    }
    return result
}
export const removeEmptyMapValues = (obj = {}) => {
    const result = {}
    for (let key in obj) {
        if (obj[key] == null || (typeof obj[key] == "object" && Object.keys(obj[key]).length == 0)) continue
        result[key] = obj[key]
    }
    return result
}

const playerAccountDataCache = new (GetJavaClass("java.util.concurrent.ConcurrentHashMap"))()
const GetPlayerAccountCacheKey = (playerDataToScan) => `${playerDataToScan}`.replaceAll("-", "").toLowerCase()
const IsMojangAccountUUID = (uuid) => uuid.length != 32 || uuid[12] == "4"
const _GetPlayerAccountData = (playerDataToScan, onAccountData) => {
    const callback = (success, playerData) => {
        try {
            onAccountData(success, playerData)
        } catch (e) {
            ChatDebug("&cError in GetPlayerAccountData callback", e, e.stack)
        }
    }
    const cacheKey = GetPlayerAccountCacheKey(playerDataToScan)
    const isUUID = cacheKey.length >= 32
    if (isUUID && !IsMojangAccountUUID(cacheKey)) {
        callback(false, { isNotFound: true, isFakePlayer: true })
        return
    }

    const cached = playerAccountDataCache.get(cacheKey)
    if (cached) {
        callback(cached.success, cached.data)
        return
    }

    const url = isUUID ? uuidToUsernameLink : usernameToUUIDLink
    fetch(`${url}/${playerDataToScan}`, {
        headers: defaultHeaders,
        fullResponse: true,
        timeout: 5000,
    })
    .then(response => {
        if (response.status == 204 || response.status == 404) {
            const result = { success: false, data: { isNotFound: true } }
            playerAccountDataCache.put(cacheKey, result)
            callback(result.success, result.data)
            return
        }

        if (response.status < 200 || response.status >= 300) {
            callback(false, {
                isError: true,
                data: { errorMessage: `HTTP ${response.status}` },
            })
            return
        }
        let playerInfo = null
        try {
            playerInfo = response.body ? JSON.parse(response.body) : null
        } catch (e) {
            callback(false, {
                isError: true,
                data: { errorMessage: `Invalid response (HTTP ${response.status})` },
            })
            return
        }
        if (isNullOrUndefined(playerInfo)) {
            callback(false, {
                isNull: true,
            })
            return
        }
        if (playerInfo.errorMessage) {
            callback(false, {
                isError: true,
                data: playerInfo,
            })
            return
        }

        const result = {
            success: true,
            data: {
                playerUUID: NormalizePlayerUUID(playerInfo["id"]),
                playerUsername: playerInfo["name"],
            },
        }
        playerAccountDataCache.put(cacheKey, result)
        callback(result.success, result.data)
    })
    .catch(e => {
        callback(false, {
            isException: true,
            data: e,
        })
    })
}
export const TryGetPlayerAccountData = (playerDataToScan, callback) => {
    _GetPlayerAccountData(playerDataToScan, callback)
}
export const GetPlayerAccountData = (sourceID, playerDataToScan, callback) => {
    _GetPlayerAccountData(playerDataToScan, (success, playerData) => {
        if (!success) {
            if (playerData.isFakePlayer) return
            if (playerData.isNotFound) {
                ChatMessage(`&cError #6 in ${sourceID}: No Mojang account found for ${playerDataToScan}.`)
                return
            }
            if (playerData.isException) {
                ChatMessage(`&cError #2 in ${sourceID}: ${playerData.data.message}|${playerData.data.stack}`)
                return
            }
            if (playerData.isError) {
                ChatMessage(`&cError #3 in ${sourceID}: ${playerData.data.errorMessage}.`)
                return
            }
            if (playerData.isNull) {
                ChatMessage(`&cError #4 in ${sourceID}: PlayerData is null.`)
                return
            }
            ChatMessage(`&cUnexpected Error #5 in ${sourceID}: ${JSON.stringify(playerData)}.`)
            return
        }
        callback(playerData)
    })
}

export const getSkyblockItemUUID = (itemStack) => {
    const uuid = ZItemUtils.getSkyblockItemUUID(itemStack)
    return uuid == null ? null : `${uuid}`
}
export const clearSkyblockUUIDCache = () => {
    ZItemUtils.clearSkyblockUUIDCache()
}

register("worldUnload", () => { _unload() })
register("gameUnload", () => {
    _unload()
    _isLoaded = false
})
register("gameLoad", () => {
    _unload()
    _isLoaded = true
})

function _unload() {
    ZItemUtils.clearSkyblockUUIDCache()
}
export const isLoaded = () => { return _isLoaded }

export const regexCache = new LRUCacheMap(512)
export const parseRegexString = (input) => {
    if (regexCache.has(input)) {
        return regexCache.get(input)
    }

    const regexParts = input.match(/^\/(.*)\/([a-z]*)$/i)
    if (!regexParts) throw new Error("Invalid regex format. Use /pattern/flags")

    const [, pattern, flags] = regexParts
    const regex = new RegExp(pattern, flags)
    regexCache.put(input, regex)

    return regex
}

export const createSingletonTrigger = (triggerName) => {
    return createCustomTrigger(triggerName)
}

export const GetItemStackHash = (itemStack) => {
    return ZItemUtils.getItemStackHash(itemStack)
}
export const GetNBTObjectHash = (nbtObject) => {
    return nbtObject ? System.identityHashCode(nbtObject) : null
}

function RegisterCustomEvents() {
    renderItemTooltipTrigger = createSingletonTrigger("ZCore:RenderItemTooltip")
}

function RegisterTooltipLines() {
    register("itemTooltipLines", (itemStack, tooltipList) => {
        if (!isLoaded()) return
        renderItemTooltipTrigger.trigger(itemStack, tooltipList)
    })
}

const saveLock = KeepOnReload("saveLock", new (GetJavaClass("java.util.concurrent.locks.ReentrantLock"))())
export const KeepUnreadableFile = (filePath) => {
    const keptFilePath = `${filePath}.${Date.now()}.corrupt`
    try {
        Files.move(Paths.get(filePath), Paths.get(keptFilePath))
        console.log(`[ZCore] Couldn't read ${filePath}, kept it as ${keptFilePath}`)
    } catch (e) {
        console.error(e)
    }
}
export const ReadJSONFile = (filePath) => {
    if (!FileLib.exists(filePath)) return null
    try {
        const data = JSON.parse(`${FileLib.read(filePath)}`)
        if (data != null) return data
    } catch (e) {
        console.error(e)
    }
    KeepUnreadableFile(filePath)
    return null
}
export const WriteFileAtomic = (filePath, text) => {
    const tempPath = `${filePath}.${java.lang.Thread.currentThread().getId()}.tmp`
    FileLib.write(tempPath, text, true)
    const source = Paths.get(tempPath)
    const target = Paths.get(filePath)
    try {
        Files.move(source, target, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE)
    } catch (e) {
        Files.move(source, target, StandardCopyOption.REPLACE_EXISTING)
    }
}

export const RunWithSaveLock = (callback) => {
    return RunWithLock(saveLock, callback)
}

export class SaveTracker {
    constructor() {
        this.revision = 0
        this.savedRevision = 0
    }
    markDirty() {
        this.revision++
    }
    isDirty() {
        return this.revision != this.savedRevision
    }
    save(filePath, getText) {
        if (!this.isDirty()) return false
        const revision = this.revision
        const text = getText()
        if (text == null) return false
        WriteFileAtomic(filePath, text)
        this.savedRevision = revision
        return true
    }
}

RegisterCustomEvents()
RegisterTooltipLines()
