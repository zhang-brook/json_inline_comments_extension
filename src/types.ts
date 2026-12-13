/**
 * 注释以 JSON path 为键，平铺保存在所在 JSON 文件的注释键下
 */
export type JsonComments = Record<string, string>

export enum JsonCommentsConfigs{
    // 保存注释的JSON文件中的入口key
    EntryKey="entryKey",
    /// 是否启用注释功能
    Enable="enable",
}
