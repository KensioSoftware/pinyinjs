/**
 * Each listed text, with the pinyin GB/T 16159 writes it in.
 *
 * See {@link import("./listed-names.js").LISTED_NAME} for why they are listed.
 *
 * A capitalised word is a proper noun. Both scripts are listed, since a run is
 * matched in the script it is in.
 */
export const LISTED_NAMES: ReadonlyMap<string, string> = new Map([
  // People in 歇后语 and sayings.
  ["郑板桥", "Zhèng Bǎnqiáo"],
  ["鄭板橋", "Zhèng Bǎnqiáo"],
  ["徐庶", "Xú Shù"],
  ["蒋干", "Jiǎng Gàn"],
  ["蔣幹", "Jiǎng Gàn"],
  ["严嵩", "Yán Sōng"],
  ["嚴嵩", "Yán Sōng"],
  ["杨五郎", "Yáng Wǔláng"],
  ["楊五郎", "Yáng Wǔláng"],
  ["孟获", "Mèng Huò"],
  ["孟獲", "Mèng Huò"],
  ["王叔和", "Wáng Shūhé"],
  // Cao Cao's camp, the Jia family and the temple of the immortal Lü Dongbin.
  ["曹营", "Cáo yíng"],
  ["曹營", "Cáo yíng"],
  ["贾家", "Jiǎ jiā"],
  ["賈家", "Jiǎ jiā"],
  ["贾门", "Jiǎ mén"],
  ["賈門", "Jiǎ mén"],
  ["吕祖庙", "Lǚzǔ Miào"],
  ["呂祖廟", "Lǚzǔ Miào"],
  // The states of Qin and Chu in 楚虽三户，亡秦必楚.
  ["亡秦必楚", "wáng Qín bì Chǔ"],
  ["楚虽三户", "Chǔ suī sānhù"],
  ["楚雖三戶", "Chǔ suī sānhù"],
  // Foreign names in the 例句.
  ["尤巴", "Yóubā"],
  ["吉雄", "Jíxióng"],
  ["安田", "Āntián"],
  ["藏王", "Zàngwáng"],
  // The stand-in names of 张三李四, and names the dictionary writes solid or
  // leaves without a capital.
  ["张三", "Zhāng Sān"],
  ["張三", "Zhāng Sān"],
  ["李四", "Lǐ Sì"],
  ["王麻子", "Wáng Mázi"],
  ["东方朔", "Dōngfāng Shuò"],
  ["東方朔", "Dōngfāng Shuò"],
  ["西施", "Xīshī"],
  ["广东话", "Guǎngdōnghuà"],
  ["廣東話", "Guǎngdōnghuà"],
  // The dynasties and their histories, which 6.3.3 writes with a capital.
  ["夏朝", "Xiàcháo"],
  ["商朝", "Shāngcháo"],
  ["周朝", "Zhōucháo"],
  ["秦朝", "Qíncháo"],
  ["汉朝", "Hàncháo"],
  ["漢朝", "Hàncháo"],
  ["晋朝", "Jìncháo"],
  ["晉朝", "Jìncháo"],
  ["隋朝", "Suícháo"],
  ["唐朝", "Tángcháo"],
  ["宋朝", "Sòngcháo"],
  ["元朝", "Yuáncháo"],
  ["明朝", "Míngcháo"],
  ["清朝", "Qīngcháo"],
  ["商代", "Shāngdài"],
  ["周代", "Zhōudài"],
  ["秦代", "Qíndài"],
  ["汉代", "Hàndài"],
  ["漢代", "Hàndài"],
  ["晋代", "Jìndài"],
  ["晉代", "Jìndài"],
  ["隋代", "Suídài"],
  ["唐代", "Tángdài"],
  ["宋代", "Sòngdài"],
  ["元代", "Yuándài"],
  ["明代", "Míngdài"],
  ["清代", "Qīngdài"],
  ["汉史", "Hànshǐ"],
  ["漢史", "Hànshǐ"],
  ["唐史", "Tángshǐ"],
  ["宋史", "Sòngshǐ"],
  ["元史", "Yuánshǐ"],
  ["明史", "Míngshǐ"],
  ["清史", "Qīngshǐ"],
]);
