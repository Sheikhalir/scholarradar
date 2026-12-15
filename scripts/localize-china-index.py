"""Produce bilingual China CSV from the official Chinese roster. Requires pypinyin 0.55.0."""
import csv,re,sys
from pathlib import Path
from pypinyin import lazy_pinyin
provinces=dict(zip("北京市 天津市 河北省 山西省 内蒙古自治区 辽宁省 吉林省 黑龙江省 上海市 江苏省 浙江省 安徽省 福建省 江西省 山东省 河南省 湖北省 湖南省 广东省 广西壮族自治区 海南省 重庆市 四川省 贵州省 云南省 西藏自治区 陕西省 甘肃省 青海省 宁夏回族自治区 新疆维吾尔自治区".split(),"Beijing|Tianjin|Hebei|Shanxi|Inner Mongolia|Liaoning|Jilin|Heilongjiang|Shanghai|Jiangsu|Zhejiang|Anhui|Fujian|Jiangxi|Shandong|Henan|Hubei|Hunan|Guangdong|Guangxi|Hainan|Chongqing|Sichuan|Guizhou|Yunnan|Tibet|Shaanxi|Gansu|Qinghai|Ningxia|Xinjiang".split("|"),strict=True))
city_names={"呼和浩特市":"Hohhot","乌鲁木齐市":"Ürümqi","拉萨市":"Lhasa","重庆市":"Chongqing","厦门市":"Xiamen","西安市":"Xi’an","哈尔滨市":"Harbin","齐齐哈尔市":"Qiqihar","大兴安岭地区":"Daxing’anling","延边朝鲜族自治州":"Yanbian Korean Autonomous Prefecture","阿坝藏族羌族自治州":"Aba Tibetan and Qiang Autonomous Prefecture","甘孜藏族自治州":"Garzê Tibetan Autonomous Prefecture","凉山彝族自治州":"Liangshan Yi Autonomous Prefecture","伊犁哈萨克自治州":"Ili Kazakh Autonomous Prefecture"}
known={"4111010001":"Peking University","4111010003":"Tsinghua University","4111010002":"Renmin University of China","4123010213":"Harbin Institute of Technology","4131010247":"Tongji University","4131010248":"Shanghai Jiao Tong University","4133010335":"Zhejiang University","4142010487":"Huazhong University of Science and Technology","4143010533":"Central South University","4144014325":"Southern University of Science and Technology","4144016407":"The Chinese University of Hong Kong, Shenzhen","4161010698":"Xi’an Jiaotong University","4132010287":"Nanjing University of Aeronautics and Astronautics","4135010384":"Xiamen University","4161010718":"Shaanxi Normal University"}
common={"复旦大学":"Fudan University","南京大学":"Nanjing University","武汉大学":"Wuhan University","北京师范大学":"Beijing Normal University","中山大学":"Sun Yat-sen University","四川大学":"Sichuan University","南开大学":"Nankai University","天津大学":"Tianjin University","山东大学":"Shandong University","中国科学技术大学":"University of Science and Technology of China","北京航空航天大学":"Beihang University","北京理工大学":"Beijing Institute of Technology","大连理工大学":"Dalian University of Technology","中国人民大学":"Renmin University of China","西北工业大学":"Northwestern Polytechnical University","华东师范大学":"East China Normal University","电子科技大学":"University of Electronic Science and Technology of China","兰州大学":"Lanzhou University","湖南大学":"Hunan University","重庆大学":"Chongqing University","中国科学院大学":"University of Chinese Academy of Sciences","南方科技大学":"Southern University of Science and Technology"}
types={"职业技术学院":"Vocational and Technical College","职业技术大学":"Vocational and Technical University","职业大学":"Vocational University","职业学院":"Vocational College","高等专科学校":"Junior College","师范大学":"Normal University","师范学院":"Teachers College","理工大学":"University of Technology","科技大学":"University of Science and Technology","医科大学":"Medical University","医学院":"Medical College","工业大学":"University of Technology","农业大学":"Agricultural University","大学":"University","学院":"College","学校":"School"}
auth={"教育部":"Ministry of Education","工业和信息化部":"Ministry of Industry and Information Technology","中国科学院":"Chinese Academy of Sciences","中国社会科学院":"Chinese Academy of Social Sciences","外交部":"Ministry of Foreign Affairs","公安部":"Ministry of Public Security","国家卫生健康委员会":"National Health Commission","新疆生产建设兵团":"Xinjiang Production and Construction Corps"}
notes={"民办":"Private","中外合作办学及内地与港澳合作办学":"Joint education (international or mainland–Hong Kong/Macao)","境外高等教育机构在海南自由贸易港设立的实施理工农医类学科专业教育的学校":"Overseas institution’s STEM, agriculture or medicine school in the Hainan Free Trade Port"}
def py(s,sep=" "):
 return sep.join(lazy_pinyin(s)).title()
def city(s):
 if s in city_names:return city_names[s]
 if s in provinces:return provinces[s]
 for v, en in [('地区',' Prefecture'),('自治州',' Autonomous Prefecture'),('自治县',' Autonomous County'),('盟',' League'),('市',''),('县',' County'),('区',' District')]:
  if s.endswith(v):return py(s[:-len(v)],"")+en
 return py(s,"")
def name(s):
 for zh,en in types.items():
  if s.endswith(zh) and len(s)>len(zh):return py(s[:-len(zh)])+" "+en
 return py(s)
def sponsor(s):
 if s in auth:return auth[s]
 if s in provinces:return provinces[s]
 for k,v in provinces.items():
  if s in {k+"教育厅",k+"教委"}:return v+" Education Authority"
 return py(s)
src=Path(sys.argv[1] if len(sys.argv)>1 else "public/china-universities.csv")
dst=Path(sys.argv[2] if len(sys.argv)>2 else "public/china-universities-en.csv")
with src.open(encoding="utf-8-sig") as file:
 rows=list(csv.DictReader(file))
with dst.open("w",encoding="utf-8-sig",newline="") as file:
 w=csv.writer(file,lineterminator="\n")
 w.writerow([*rows[0].keys(),"name_en","name_status","province_en","city_en","authority_en","notes_en"])
 for r in rows:
  original=r["name_zh"]
  en=known.get(r["institution_id"]) or common.get(original)
  w.writerow([*r.values(),en or name(original),"Reference English name" if en else "Romanized / descriptive name",provinces[r["province_zh"]],city(r["city_zh"]),sponsor(r["authority_zh"]),notes.get(r["notes_zh"],"")])
