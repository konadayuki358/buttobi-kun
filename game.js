'use strict';
const C={tapMs:5000,earlyHoldMs:800,chargeMs:2000,flightMs:3000,eventMs:620,maxEvents:5,landMs:250,tapBP:100,chargeBP:10000,swipeBP:2000,swipePx:42,swipeSpeed:1.4,countWeights:[38,28,18,11,5],newPoolChance:0.45,followupChance:0.12,longPoolChance:0.28,blueOniFollowupChance:0.32,discoveryChance:0.75};
// Add events here. min/max are metres; bp is multiplier in basis points.
const EVENTS=[
['cat','猫のひと押し','🐈',0,null,38,11000,'猫が前足でちょいっと押した！'],
['kick','おじさんのドロップキック','👨',0,null,24,15000,'通りすがりのおじさんが追撃！'],
['sneeze','くしゃみの反動','💨',0,null,14,10500,'くしゃみの勢いで飛んだ！'],
['pot','植木鉢でバウンド','🪴',1,100,42,12000,'植木鉢のふちでぽーん！'],
['baseball','野球少年のホームラン','⚾',10,300,32,20000,'野球少年が見事に打ち返した！'],
['trampoline','トランポリン','🟠',100,1000,32,17000,'着地と思ったら大ジャンプ！'],
['truck','トラックの体当たり','🚚',1000,3000,40,30000,'トラックの勢いで遥か彼方へ！'],
['sayonara','逆転サヨナラホームラン','⚾',1000,3000,8,100000,'奇跡の一打！']
 ].map(([id,name,icon,min,max,weight,bp,desc])=>({id,name,icon,min,max,weight,bp,desc,group:max===null?'common':'distance',legacy:true}));
// New events: [id, name, emoji, min metres, max metres, weight, multiplier BP, description, motion, optional condition].
const NEW_EVENTS=[
['chabudai','飛んできたちゃぶ台と激突！','🪵💥',0,null,18,14500,'別ゲームから飛んできたちゃぶ台に当たり、くるくる回って加速！','roll'],
['bonsai','盆栽おじさんのひと振り','🪴👴',0,null,15,16000,'盆栽をかばったおじさんの一撃で飛び直す！','hit'],
['oni','鬼の金棒ホームラン','👹🏏',0,null,10,26000,'鬼が金棒で豪快に打ち返した！','home'],
['alien','宇宙人のデコピン','🛸👽',0,null,1,50000,'UFOから降りた宇宙人が指一本で吹っ飛ばした！','beam'],
['angel','天使のデコピン','👼',0,null,1,45000,'羽が舞った直後、天使の強烈な一撃！','home'],
['pigeons','鳩の団体便','🐦🐦🐦',0,null,20,11200,'鳩の群れに乗って少し先まで運ばれた！','ride'],
['witch','魔女のほうきに相乗り','🧙🧹',0,null,16,13500,'ほうきにちょこんと乗ったまま加速！','ride'],
['ramen','ラーメン屋の湯気','🍜♨️',0,null,22,10800,'丼から立ちのぼる湯気でふわっと浮き直す！','float'],
['sand','砂場スコップ返し','🏖️',1,30,26,12500,'スコップがてこのように跳ね上がった！','bounce'],
['frog','カエルの背中で大ジャンプ','🐸',30,100,24,15000,'カエルと同時にぴょん！','bounce'],
['toaster','自動で飛び出すトースター','🍞',50,250,23,16500,'すっぽり収まってから焼きたて風に飛び出した！','bounce'],
['onigiri','転がるおにぎりに追突','🍙',100,500,24,12000,'おにぎりと一緒にゴロゴロ加速！','roll'],
['bike','爆速ママチャリの荷台','🚲',300,900,23,14000,'荷台に落ち、そのまま運ばれた！','ride'],
['fireworks','花火大会の花火と一緒にドーン！','🎆',1000,3000,3,40000,'花火が開く瞬間に一緒に打ち上がった！','burst'],
['kite','巨大だこに引っかかった','🪁',2000,5000,24,18000,'糸に引っかかって、弧を描いてひとっ飛び！','ride'],
['whale','クジラの潮吹き','🐋',5000,15000,24,22000,'海に落ちる寸前、潮吹きで再発射！','burst'],
['odd_km','奇数キロのファンファーレ','🎺',0,null,15,13000,'ラッパの勢いで飛び直した！','hit','odd'],
['even_km','偶数キロのUFO回収便','🛸',0,null,15,15500,'光で吸い上げられ、先にポイッと投げられた！','beam','even'],
['jackpot','ゾロ目ジャックポット','🎰',0,null,0.2,100000,'数字がそろって大加速！','burst','jackpot'],
['target100','100mの的にスポッ','🎯',99,101,18,20000,'的に当たって跳ね返った！','bounce','target'],
['morning','朝のモーニング便','☕🍞',0,null,18,11500,'トーストが飛んできてふわっと押し出した！','float','morning'],
['night','夜更かしおばけ','🌙👻',0,null,18,14000,'着地前におばけがびっくりさせて加速！','hit','night'],
['pinch_oni','代打、鬼！','👹🏏',0,null,6,32000,'野球少年のあと、鬼が代打でさらに打ち返した！','home','after_baseball'],
['table_cat','ちゃぶ台の下から猫','🪵🐈',0,null,6,12500,'ちゃぶ台の下から猫が出てきて最後にひと押し！','hit','after_chabudai'],
['marimo','超巨大マリモがぶつかってきた！','🟢',0,null,15,17500,'超巨大マリモがゴロゴロ転がってきて弾き飛ばした！','roll'],
['sheep','めちゃくちゃ強い羊のタックルだ！','🐦‍⬛🐑',0,null,8,30000,'カラスが飛び去った直後、羊が猛ダッシュでタックル！','home'],
['hinoki','ヒノキの棒でホームラン！','🪵',0,null,10,22000,'ヒノキの棒でカキーン！ と打ち上げられた！','home']
,['elf_arrow','エルフの弓矢','🧝‍♀️🏹',0,null,14,17000,'エルフの弓矢がヒュンと飛び、ぶっとび君を打ち上げた！','shoot']
,['fairy_prank','妖精のイタズラ','🧚‍♂️✨',0,null,18,11800,'妖精のイタズラでふわっと進路が変わり、加速した！','float']
,['unicorn','ユニコーンの頭突き','🦄',0,null,9,24000,'ユニコーンの頭突きでキラキラと突き飛ばされた！','rush']
,['gorilla_throw','ゴリラが投げ飛ばす','🦍',0,null,8,28000,'ゴリラがぐいっと持ち上げて、上へ放り投げた！','toss']
,['boar_tackle','イノシシのタックル','🐗',0,null,16,15500,'イノシシのタックルで一直線に飛び直した！','rush']
,['deer_butt','鹿の頭突き','🦌',0,null,13,16500,'鹿の頭突きでぴょんと弾かれた！','rush']
,['goat_butt','ヤギの頭突き','🐐',0,null,15,15000,'ヤギの頭突きでコツンと飛び直した！','rush']
,['sumo_slap','お相撲さんの張り手','🤼',0,null,10,22000,'お相撲さんの張り手で豪快に弾き飛ばされた！','slap']
,['wrestler_tackle','プロレスラーのタックル','🤼',0,null,9,25000,'プロレスラーのタックルが炸裂！','rush']
,['god_flick','神のデコピン','☝️✨',0,null,1,65000,'神のデコピンが額に直撃し、ものすごい勢いで飛んだ！','flick']
,['merlion_fountain','マーライオンの噴水','🦁⛲',0,null,7,23000,'マーライオンの噴水で一気に押し流された！','spray']
,['water_gun','小便小僧の水鉄砲','⛲💦',0,null,11,14500,'小便小僧の水鉄砲でシュッと押し出された！','spray']

].map(([id,name,icon,min,max,weight,bp,desc,motion,condition])=>({id,name,icon,min,max,weight,bp,desc,motion,condition,group:condition?'special':max===null?'common':'distance',legacy:false}));
const LONG_EVENTS=[
[100, "red_oni_swing", "泣いた赤鬼の金棒フルスイング", "👹🏏", 7, 21000, "涙で前が見えないのに、ど真ん中に当たった！", "home"],
[100, "blue_oni_swing", "優しい青鬼の金棒フルスイング", "🔵🏏", 7, 25000, "「痛くないようにね」と、そっと構えて全力スイング！", "home"],
[100, "teacup_loop", "巨大湯のみのふちで一回転", "🍵", 11, 13600, "お茶には落ちず、ふちを一周して飛び出した！", "roll"],
[100, "tengu_tailwind", "天狗のうちわで追い風特急", "👺🍃", 11, 15500, "天狗がひとあおぎ。ぶっとびくんだけ猛スピード！", "ride"],
[100, "rice_lid", "大盛り炊飯器のふたパーン！", "🍚💨", 11, 17400, "炊き上がりと同時に、湯気ごと打ち上がった！", "burst"],
[100, "tanuki_drum", "化け狸の腹太鼓返し", "🦝🥁", 11, 16100, "ぽん、ぽん。最後の一発だけやたら強い！", "bounce"],
[1000, "dragon_sneeze", "龍のくしゃみ", "🐉💨", 10, 22000, "背中に乗せてくれると思ったら、鼻先から発射！", "burst"],
[1000, "whale_relay", "クジラの潮吹きリレー", "🐋🐋", 10, 20000, "一頭目の潮から二頭目の潮へ、空中で乗り継いだ！", "spray"],
[1000, "cloud_frisbee", "雲の上のフリスビー大会", "☁️🥏", 10, 17500, "雲の巨人たちにフリスビー扱いされた！", "roll"],
[1000, "ferry_horn", "フェリーの汽笛で再出発", "⛴️🔊", 10, 15500, "乗船する前に、汽笛の勢いで港を通過！", "float"],
[1000, "rainbow_slide", "虹のすべり台・終点なし", "🌈", 10, 18800, "七色を滑りきった先に、着地点がなかった！", "ride"],
[1000, "sky_ramen", "雲の上の替え玉発射", "☁️🍜", 10, 17000, "替え玉と間違えられ、隣の国まで飛ばされた！", "toss"],
[10000, "moon_mochi", "月うさぎの餅つきフルスイング", "🌙🐇", 10, 26000, "餅じゃないと気づいたのは、振り抜いたあと！", "home"],
[10000, "alien_flick_cup", "宇宙人のデコピン世界大会", "🛸👽🏆", 6, 30000, "ぶっとびくん、まさかの公式球に採用！", "flick"],
[10000, "saturn_juggle", "土星の輪っかでお手玉", "🪐", 10, 22000, "輪っかを一周して、出口からぽーん！", "roll"],
[10000, "earth_return", "地球の裏側から「おかえり」", "🌏", 10, 19500, "着いたと思ったら、反対側から打ち返された！", "bounce"],
[10000, "continent_pan", "巨大フライパンで大陸返し", "🍳🌎", 10, 24000, "ひっくり返されたのは大陸じゃなくて、ぶっとびくんだけ！", "toss"],
[10000, "space_table", "宇宙ちゃぶ台返し", "🪐🪵💥", 10, 24800, "ついに飛ばしたちゃぶ台そのものが追いついた！", "roll"],
[100, "kappa_skip", "河童の水切り五段跳び", "🥒💦", 10, 15800, "河童に小石と間違えられて、水面をぽんぽん五段跳び！", "bounce"],
[100, "shachihoko_tail", "金のしゃちほこのしっぽ返し", "🏯🐟", 10, 17000, "屋根の端で金のしっぽがぴん！ 雲の高さまで巻き返した！", "toss"],
[100, "giant_kite", "大凧にさらわれた！", "🪁🌬️", 10, 16400, "大凧のしっぽに引っかかって、山をひとっ飛び！", "ride"],
[100, "yuki_snowball", "雪女の特大雪玉ころがし", "❄️⛄", 10, 18200, "雪玉から顔だけ出したまま、峠をころころ突破！", "roll"],
[1000, "leviathan_breath", "リヴァイアサンの息吹", "🐉🌊", 10, 24500, "海から顔を出したリヴァイアサンのひと息で、波のトンネルを突き抜けた！", "spray"],
[1000, "poseidon_thunder", "ポセイドンの雷", "🔱⚡", 10, 25300, "三叉槍を空へ掲げたら、海の上を青い稲妻が走った！", "burst"],
[1000, "kraken_trampoline", "クラーケンの八本足トランポリン", "🐙🌊", 10, 21200, "落ちる先に次の足。八本ぜんぶで跳ね返された！", "bounce"],
[1000, "iceberg_slalom", "氷山ペンギンの特急そり", "🐧🧊", 10, 18600, "ペンギンのそりに乗せられて、氷山の間をすいすい抜けた！", "ride"],
[10000, "comet_pickup", "ほうき星に途中乗車", "☄️🌟", 10, 26200, "彗星のしっぽに乗ったら、次の停車駅は地球のずっと先！", "ride"],
[10000, "aurora_whip", "オーロラの七色ジャンプ", "🌌🌈", 10, 23500, "ゆらゆら揺れる光に包まれて、七色の向こうへ飛び出した！", "float"],
[10000, "black_hole_wrong_exit", "ブラックホール、出口まちがい", "🕳️✨", 10, 29500, "吸い込まれたと思ったら、反対側から勢いよく吐き出された！", "roll"],
[10000, "galaxy_balloon", "銀河の巨大風船がぱーん！", "🎈💫", 10, 27000, "星まで詰まった風船が割れて、ぶっとびくんだけさらに加速！", "burst"],
[100, "raijin_drum", "雷神の太鼓で雲を突き破る", "⚡🥁", 10, 20400, "太鼓がゴロゴロ鳴った瞬間、雲のてっぺんを突き抜けた！", "burst"],
[100, "squid_ink_jet", "巨大ダイオウイカの墨ジェット", "🦑💨", 10, 18600, "墨を吐く勢いで、海面からジェット発進！", "spray"],
[1000, "undersea_bubble_lift", "海底火山の泡エレベーター", "🫧🌋", 10, 22200, "海底から上がる大きな泡に乗ったら、海面よりずっと先まで！", "float"],
[1000, "polar_aurora", "北極のオーロラに巻き上げられた", "❄️🌌", 10, 23200, "北極の風に乗って、オーロラのカーテンがふわりと押し上げた！", "ride"],
[10000, "lunar_return_post", "月面から地球へ送り返す「おかえり便」", "🌕📦", 10, 28000, "月の郵便屋さんに「地球行き」の札を貼られて飛び直した！", "toss"]
].map(([minKm,id,name,icon,weight,bp,desc,motion])=>({id,name,icon,min:minKm*1000,max:null,weight,bp,desc,motion,group:'long',minKm,legacy:false}));
const FESTIVAL_EVENTS=[
["geyser", "間欠泉のど真ん中！", "♨️💦", 15, 16400, "着地した瞬間、間欠泉がドーン！ お湯ごと空へ！", "spray", null],
["mikoshi", "お神輿わっしょい！", "🏮⛩️", 14, 14900, "わっしょいの掛け声で、お神輿からぽーん！", "bounce", null],
["kusudama", "くす玉が割れて中身ごと発射！", "🎊✨", 14, 15100, "パーン！ お祝いの紙吹雪に混じって飛び出した！", "burst", null],
["doryaa_man", "どりゃあおじさんのどりゃあパンチ！", "👊💨", 12, 19200, "「どりゃあ！」の一声。今の風圧だけじゃないよね？", "hit", null],
["mochi_pestle", "餅つきの杵でぺったん返し", "🍡💥", 14, 15600, "餅より弾力があったので、杵のほうまで跳ねた！", "home", null],
["sushi_belt", "回転寿司のレーンから場外へ", "🍣💨", 15, 13600, "皿に乗ったら特急レーン。注文席を通り過ぎた！", "ride", null],
["abacus_bead", "巨大そろばんの玉に弾かれた", "🧮💥", 15, 14800, "ご破算で願いましては、ぶっとび君ひとつ！", "bounce", null],
["cat_toy", "猫じゃらしのしなりでぴょーん", "🐈🌾", 17, 12800, "猫じゃらしが限界までしなって、逆にじゃらされた！", "toss", null],
["furoshiki_parachute", "風呂敷パラシュートで逆上昇", "🪂🍃", 16, 13200, "降りるはずが、上昇気流に拾われてもう一度空へ！", "float", null],
["takoyaki_flip", "たこ焼き返しの手違い", "🐙🥢", 14, 14400, "くるっと返すはずが、鉄板の外まで飛んでった！", "roll", null],
["koinobori", "でっかい鯉のぼりに吸い込まれた", "🎏💨", 15, 15300, "口から入って、しっぽから勢いよく発射！", "ride", null],
["futon_beater", "おばあちゃんの布団たたき一発", "👵🧹", 13, 17700, "ぱんっ！ 布団じゃないほうが、いい音で飛んでった！", "slap", null],
["volcano_eruption", "噴火だー！", "🌋💥", 10, 22000, "間欠泉でひと安心したら、足元から今度は大噴火！", "burst", "after_geyser"],
["festival_drum", "大太鼓のドドン返し", "🥁🏮", 10, 17600, "お神輿の次は大太鼓。最後のドドンでさらに跳んだ！", "home", "after_mikoshi"],
["confetti_whirl", "紙吹雪のつむじ風", "🎊🌪️", 10, 16200, "くす玉の紙吹雪がぐるぐる巻いて、空高く持ち上げた！", "roll", "after_kusudama"],
["doryaa_granny", "どりゃあおばあちゃんの「まだ甘い！」", "👵👊", 10, 24600, "おじさんの一撃では物足りない？ おばあちゃんが本気を出した！", "slap", "after_doryaa_man"],
["repdigit_pinball", "ピンボールのボーナス突入！", "🎰🟡", 10, 19700, "ゾロ目がそろってピンボールのバンパーが一斉に光った！", "bounce", "repdigit_km"],
["century_cannon", "キリ番お祝い砲！", "🎉🎇", 10, 20600, "100 km刻みのキリ番をお祝い！ 花火の中から飛び出した！", "burst", "century_km"]
].map(([id,name,icon,weight,bp,desc,motion,condition])=>({id,name,icon,min:0,max:null,weight,bp,desc,motion,condition,group:condition?'special':'common',legacy:false}));
const FESTIVAL_CHAIN={
 after_geyser:'geyser',after_mikoshi:'mikoshi',after_kusudama:'kusudama',after_doryaa_man:'doryaa_man'
};
EVENTS.push(...NEW_EVENTS,...FESTIVAL_EVENTS,...LONG_EVENTS);
const CONDITION_HINTS={after_geyser:'間欠泉の直後に遭遇するかも',after_mikoshi:'お神輿の直後に遭遇するかも',after_kusudama:'くす玉の直後に遭遇するかも',after_doryaa_man:'どりゃあおじさんの直後に遭遇するかも',repdigit_km:'着地予定距離の整数kmがゾロ目（22・111 kmなど）',century_km:'着地予定距離の整数kmが100の倍数（100 km以上）',odd:'奇数km帯で遭遇するかも（1km以上）',even:'偶数km帯で遭遇するかも（1km以上）',jackpot:'着地予定の整数mが77・777・7,777mで遭遇するかも',morning:'朝5:00〜10:59に遭遇するかも',night:'夜20:00〜翌4:59に遭遇するかも',after_baseball:'あるイベントの直後に遭遇するかも',after_chabudai:'あるイベントの直後に遭遇するかも'};
const preview=window.BUTTOBI_PREVIEW===true,KEY=preview?'buttobi-kun.preview.save.v1':'buttobi-kun.pwa.save.v1';
const $=id=>document.getElementById(id),fmt=n=>n.toLocaleString('ja-JP'),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function big(x,f=0n){try{let n=BigInt(x);return n>=0n?n:f}catch{return f}}
function dist(mm){const u=mm>=1000000n?1000000n:1000n,p=u===1000000n?1000n:100n,n=(mm*p+u/2n)/u,r=(n%p).toString().padStart(p===1000n?3:2,'0').replace(/0+$/,'');return fmt(n/p)+(r?'.'+r:'')+(u===1000000n?' km':' m')}
function load(){let r={};try{r=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}let p=big(r.power,1n);return {power:p||1n,taps:big(r.taps),best:big(r.best),bestReplay:readReplay(r.bestReplay,big(r.best)),launches:big(r.launches),totalDistance:big(r.totalDistance),mostTaps:Number(r.mostTaps)||0,found:[...new Set(Array.isArray(r.found)?r.found.filter(x=>typeof x==='string'):[])],use:r.use==null?null:big(r.use,1n),gain:r.gain==null||!Number.isSafeInteger(r.gain)?null:r.gain,sound:r.sound!==false}}
let S=load(),screen='train',previous='train',phase='ready',taps=0,charge=0,held=0,hold=null,end=0,raf=0,token=0,active=new Set(),rockActive=new Set(),audio=null,audioReady=null,audioEpoch=0,voices=new Set(),chargeVoice=null,presses=new Map(),lastSound=-100;
const maxGain=()=>S.found.length+1,gain=()=>S.gain==null?maxGain():clamp(S.gain,1,maxGain()),used=()=>S.use==null?S.power:S.use<1n?1n:S.use>S.power?S.power:S.use;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S,(_,v)=>typeof v==='bigint'?v.toString():v));$('storageStatus').textContent=preview?'プレビュー専用セーブ（端末・ブラウザ内）':'端末内に自動保存中'}catch{$('storageStatus').textContent='この環境では保存できません。再読み込みで記録が消える可能性があります。'}}
// Keep the complete distance and unit on one line without shrinking short records.
function fitBestDistance(){
 const el=$('best'),available=el.clientWidth;
 if(!available)return;
 el.style.removeProperty('font-size');
 const range=document.createRange();range.selectNodeContents(el);
 const width=range.getBoundingClientRect().width;
 if(width>available){
  const natural=parseFloat(getComputedStyle(el).fontSize);
  // Leave less than a pixel of slack for rounding at small widths.
  el.style.fontSize=Math.max(9,Math.floor(natural*(available-.5)/width*10)/10)+'px';
 }
}
function stats(){$('bestReplay').setAttribute('aria-label','最高飛距離 '+dist(S.best)+'、リプレイを開く');$('power').textContent=fmt(S.power);$('gain').textContent='+'+fmt(gain());const record=dist(S.best);if($('best').textContent!==record){$('best').textContent=record;fitBestDistance()}$('totalTaps').textContent=fmt(S.taps);$('trainBook').textContent=`${EVENTS.filter(e=>S.found.includes(e.id)).length}/${EVENTS.length}`}
function powerUI(){$('usePower').value=used().toString();$('powerHint').textContent=S.use==null?'最大にすると成長に自動追従中':'固定値で使用（総パンチ力は減りません）'}
const hint=e=>e.minKm?(fmt(e.minKm)+' km以上で遭遇するかも'+(e.id==='blue_oni_swing'?' / 赤鬼の直後は出やすい':' ')):(CONDITION_HINTS[e.condition]||(e.max===null?'どこでも遭遇するかも':(e.min>=1000?`${e.min/1000}〜${e.max/1000}km`:`${fmt(e.min)}〜${fmt(e.max)}m`)+'地点で遭遇するかも'))+(isDistanceEvent(e)?'（条件一致で優先発生）':'');
function book(){const n=EVENTS.filter(e=>S.found.includes(e.id)).length;$('bookCount').textContent=`${n}/${EVENTS.length}`;$('bookFill').style.width=100*n/EVENTS.length+'%';$('bookList').replaceChildren();for(const [title,items] of [['共通イベント',EVENTS.filter(e=>e.group==='common')],['地点限定イベント',EVENTS.filter(e=>e.group==='distance')],['条件限定イベント',EVENTS.filter(e=>e.group==='special')],...[100,1000,10000].map(k=>[fmt(k)+' km以上の追撃',LONG_EVENTS.filter(e=>e.minKm===k)])]){let g=document.createElement('div');g.className='bookGroup';g.textContent=title;$('bookList').append(g);for(const e of items){let seen=S.found.includes(e.id),row=document.createElement('div'),icon=document.createElement('div'),info=document.createElement('div'),b=document.createElement('b'),sm=document.createElement('small');row.className='bookEntry';icon.className='bookIcon';if(seen&&(e.id==='chabudai'||e.id==='space_table')){const img=document.createElement('img');img.src='assets/table-angle.png';img.alt='ちゃぶ台';icon.append(img)}else icon.textContent=seen?e.icon:'？';b.textContent=seen?e.name:'？？？';sm.textContent=hint(e)+(seen?` / ×${e.bp/10000}`:'');info.append(b,sm);if(seen){let d=document.createElement('small');d.textContent=e.desc;info.append(d)}row.append(icon,info);$('bookList').append(row)}}}
function options(){$('sound').checked=S.sound;$('gainInput').value=gain();$('gainInput').max=maxGain();$('gainHint').textContent=`1〜${maxGain()}（最大設定は自動追従）`;save()}
function busy(){return ['tapping','charge','flight','event','landing'].includes(phase)&&screen==='launch'}
function show(name){if(busy())return;if(name==='options'){if(screen==='options')return;previous=screen;}screen=name;document.querySelectorAll('.screen').forEach(x=>x.hidden=x.id!==name);document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.screen===name));if(name==='launch'&&phase!=='result')reset();if(name==='book')book();if(name==='options')options();window.scrollTo(0,0)}
function lock(v){$('bestReplay').disabled=v;document.body.classList.toggle('playing',v);$('settings').disabled=v;document.querySelectorAll('nav button').forEach(x=>x.disabled=v)}
function status(tag,main,sub){$('phaseTag').textContent=tag;$('instruction').textContent=main;$('subInstruction').textContent=sub}
function meter(v){$('meterFill').style.width=clamp(v,0,1)*100+'%'}
function reset(){token++;cancelAnimationFrame(raf);phase='ready';taps=0;charge=0;held=0;hold=null;active.clear();presses.clear();stopChargeSound();clearEvent();lock(false);for(let id of ['powerControl','roundLine','meter','playStatus','launchArena'])$(id).hidden=false;for(let id of ['result','flightDistance','eventToast'])$(id).hidden=true;$('launchArena').classList.remove('flying','landed');$('bagImage').src='assets/front.png';$('bag').setAttribute('aria-label','ぶっとび君をパンチ');$('roundTaps').textContent='0';$('chargePct').textContent='0%';meter(1);status('準備','連打！','5秒連打 / 0.8秒長押しで早めにチャージ');powerUI()}
// Resume inside the user gesture; queue the first sound until resume resolves.
function audioInit(){if(!S.sound)return Promise.resolve(false);try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return Promise.resolve(false);audio??=new AC();if(audio.state==='running')return Promise.resolve(true);if(!audioReady){audioReady=Promise.resolve(audio.resume()).then(()=>audio.state==='running',()=>false).finally(()=>{audioReady=null})}return audioReady}catch{return Promise.resolve(false)}}
function withAudio(fn){const epoch=audioEpoch;if(!S.sound)return;if(audio?.state==='running'){try{fn()}catch{}return}audioInit().then(ok=>{if(ok&&S.sound&&epoch===audioEpoch)try{fn()}catch{}})}
function tone(f,b,d,v,type='triangle',delay=0){const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(audio.destination);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+d+.01)}
function beep(type='hit'){if(!S.sound)return;let now=performance.now();if(type==='hit'&&now-lastSound<35)return;if(type==='hit')lastSound=now;withAudio(()=>{if(type==='launch'){tone(150,30,.42,.23,'triangle');tone(85,34,.28,.12,'sine');tone(350,75,.15,.05,'sawtooth')}else if(type==='event'){tone(250,560,.15,.10)}else{tone(125,42,.13,.16,'triangle');tone(80,40,.09,.09,'sine')}})}
function stopChargeSound(){if(!chargeVoice)return;const {o,g}=chargeVoice;chargeVoice=null;try{const t=audio.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.00009,t,.012);o.stop(t+.06)}catch{}}
function startChargeSound(){const current=hold;if(!current||charge>=1||!S.sound)return;withAudio(()=>{if(phase!=='charge'||hold!==current||chargeVoice||charge>=1)return;const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;let f=120+charge*620;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(740,t+Math.max(.02,(1-charge)*C.chargeMs/1000));g.gain.setValueAtTime(.0009,t);g.gain.linearRampToValueAtTime(.0455,t+.03);o.connect(g);g.connect(audio.destination);o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);chargeVoice={o,g}})}
function punch(e,target,zone,layer){let g=gain();S.power+=BigInt(g);S.taps++;save();stats();beep();let r=zone.getBoundingClientRect(),x=(e?.clientX??r.left+r.width/2)-r.left,y=(e?.clientY??r.top+r.height/2)-r.top;while(layer.childElementCount>=24)layer.firstElementChild.remove();let n=document.createElement('div');n.className='fist';n.textContent='👊';n.style.left=x+'px';n.style.top=y+'px';layer.append(n);setTimeout(()=>n.remove(),180);if(zone.id==='rockZone'){let a=document.createElement('div');a.className='hitText';a.textContent='+'+fmt(g);a.style.left=x+'px';a.style.top=y+'px';layer.append(a);setTimeout(()=>a.remove(),260)}target.classList.remove('hit');void target.offsetWidth;target.classList.add('hit')}
function launchFist(){const layer=$('bagFx'),r=layer.getBoundingClientRect(),b=$('bag').getBoundingClientRect();const n=document.createElement('div');n.className='fist launchFist';n.textContent='👊';n.setAttribute('aria-hidden','true');n.style.left=(b.left+b.width/2-r.left)+'px';n.style.top=(b.top+b.height/2-r.top)+'px';layer.append(n);setTimeout(()=>n.remove(),180)}
function startTaps(){phase='tapping';lock(true);$('powerControl').hidden=true;end=performance.now()+C.tapMs;status('連打','連打！','5.00 秒');raf=requestAnimationFrame(tapTick)}
function oldestPress(){return [...presses.values()].sort((a,b)=>a.start-b.start)[0]||null}
function tapTick(t){if(phase!=='tapping')return;let left=Math.max(0,end-t),p=oldestPress();if(p&&t-p.start>=C.earlyHoldMs){startCharge(p,t);return}if(left===0){startCharge(p,t);return}meter(left/C.tapMs);$('subInstruction').textContent=(left/1000).toFixed(2)+' 秒';raf=requestAnimationFrame(tapTick)}
function beginHold(p,t){hold={id:p.id,start:p.start,x:p.x,y:p.y,lastY:p.y,lastT:t,motion:null,peak:0};updateCharge(t);startChargeSound();if(charge<1)raf=requestAnimationFrame(chargeTick)}
function startCharge(p=null,t=performance.now()){if(phase!=='tapping')return;cancelAnimationFrame(raf);phase='charge';held=0;hold=null;charge=0;$('bag').setAttribute('aria-label','長押ししてチャージ、上にスワイプ');status('チャージ','チャージ！','長押し → 上へスワイプ');meter(0);if(p)beginHold(p,t)}
function updateCharge(t){charge=clamp((held+(hold?Math.max(0,t-hold.start):0))/C.chargeMs,0,1);$('chargePct').textContent=Math.floor(charge*100)+'%';meter(charge);$('subInstruction').textContent=charge>=1?'MAX！ 上へスワイプ':'長押し → 上へスワイプ';if(charge>=1)stopChargeSound()}
function chargeTick(t){if(phase!=='charge'||!hold)return;updateCharge(t);if(charge<1)raf=requestAnimationFrame(chargeTick)}
function bagDown(e){if(e.pointerType==='mouse'&&e.button!==0)return;if(!['ready','tapping','charge'].includes(phase))return;e.preventDefault();audioInit();if(active.has(e.pointerId))return;let t=performance.now();if(phase==='tapping'&&t>=end)startCharge(oldestPress(),t);active.add(e.pointerId);try{$('launchArena').setPointerCapture(e.pointerId)}catch{}if(phase==='ready')startTaps();let p={id:e.pointerId,start:t,x:e.clientX,y:e.clientY};if(phase==='tapping'){presses.set(e.pointerId,p);taps++;$('roundTaps').textContent=fmt(taps);punch(e,$('bag'),$('launchArena'),$('bagFx'));return}if(phase==='charge'&&!hold)beginHold(p,t)}
function bagMove(e){let now=performance.now();if(phase==='tapping'){let p=presses.get(e.pointerId);if(p){p.x=e.clientX;p.y=e.clientY;if(now-p.start>=C.earlyHoldMs)startCharge(p,now)}return}if(phase!=='charge'||hold?.id!==e.pointerId)return;e.preventDefault();let dy=hold.y-e.clientY,dx=e.clientX-hold.x,step=hold.lastY-e.clientY,dt=now-hold.lastT;if(step>2){if(hold.motion===null)hold.motion=now-Math.min(dt,50);hold.peak=Math.max(hold.peak,step/Math.max(8,Math.min(dt,50)))}else if(step< -4){hold.motion=null;hold.peak=0}hold.lastY=e.clientY;hold.lastT=now;updateCharge(now);if(dy>=C.swipePx&&dy>Math.abs(dx)*.8){let speed=Math.max(hold.peak,dy/Math.max(30,now-(hold.motion??now-100)));launch(clamp(speed/C.swipeSpeed,0,1))}}
function bagEnd(e){let now=performance.now(),p=presses.get(e.pointerId);if(phase==='tapping'&&p&&now-p.start>=C.earlyHoldMs&&e.type==='pointerup')startCharge(p,now);active.delete(e.pointerId);presses.delete(e.pointerId);if(hold?.id===e.pointerId){updateCharge(now);held=charge*C.chargeMs;hold=null;cancelAnimationFrame(raf);stopChargeSound()}}
function clearEvent(view=$){const arena=view('launchArena');arena.removeAttribute('data-event');arena.removeAttribute('data-motion');view('eventActor').hidden=true;view('eventActor').textContent='';view('eventToast').hidden=true}
const actors={cat:'🐈',kick:'👨 🦶',sneeze:'💨',pot:'🪴',baseball:'🧢 ⚾',trampoline:'🟠',truck:'🚚',sayonara:'🧢 ⚾',elf_arrow:'🧝‍♀️ 🏹',fairy_prank:'🧚‍♂️ ✨',unicorn:'🦄',gorilla_throw:'🦍',boar_tackle:'🐗',deer_butt:'🦌',goat_butt:'🐐',sumo_slap:'🤼',wrestler_tackle:'🤼',god_flick:'☝️ ✨',merlion_fountain:'🦁 ⛲',water_gun:'⛲ 💦'};
function eventScene(e,delta,view=$){let arena=view('launchArena'),actor=view('eventActor');clearEvent(view);arena.classList.remove('flying');void arena.offsetWidth;arena.classList.add('flying');arena.dataset.event=e.id;if(e.motion)arena.dataset.motion=e.motion;if(e.id==='chabudai'||e.id==='space_table'){
 for(const [src,cls] of [['assets/table-angle.png','tableAngle'],['assets/table-side.png','tableSide']]){const img=document.createElement('img');img.src=src;img.className=cls;img.alt='';actor.append(img)}
}else if(e.id==='sheep'){
 for(const [emoji,cls] of [['🐦‍⬛','crowActor'],['🐑','sheepActor']]){const el=document.createElement('span');el.textContent=emoji;el.className=cls;actor.append(el)}
}else actor.textContent=actors[e.id]||e.icon;actor.hidden=false;view('eventToast').hidden=false;view('eventToast').textContent=`${e.name}${/[！!?？]$/.test(e.name)?'':'！'} +${dist(delta)}（×${e.bp/10000}）`}
function weighted(items,w){let r=Math.random()*items.reduce((s,x)=>s+w(x),0);for(const x of items){r-=w(x);if(r<0)return x}return items.at(-1)}
function baseDistance(p,t,c,s){return p*1000n*(10000n+BigInt(t)*BigInt(C.tapBP))*BigInt(10000+Math.round(c*C.chargeBP))*BigInt(10000+Math.round(s*C.swipeBP))/1000000000000n}
function eligible(e,mm,previousId,hour){
 if(e.id===previousId||mm<BigInt(e.min)*1000n||(e.max!==null&&mm>BigInt(e.max)*1000n))return false;
 const km=mm/1000000n,m=mm/1000n;
 if(Object.hasOwn(FESTIVAL_CHAIN,e.condition))return previousId===FESTIVAL_CHAIN[e.condition];
 switch(e.condition){
 case 'repdigit_km':return km>=11n&&/^([1-9])\1+$/.test(km.toString());
 case 'century_km':return km>=100n&&km%100n===0n;
 case 'odd':return km>=1n&&km%2n===1n;
 case 'even':return km>=1n&&km%2n===0n;
 case 'jackpot':return [77n,777n,7777n].includes(m);
 case 'morning':return hour>=5&&hour<11;
 case 'night':return hour>=20||hour<5;
 case 'after_baseball':return previousId==='baseball';
 case 'after_chabudai':return previousId==='chabudai';
 default:return true;
 }
}
// Re-evaluate landing rules after every hit. Keep narrow distance triggers ahead of parity.
function isParity(e){return e.condition==='odd'||e.condition==='even'}
function isDistanceEvent(e){return e.max!==null||isParity(e)||['jackpot','repdigit_km','century_km'].includes(e.condition)}
function distancePriority(e){return e.condition==='jackpot'?-2:['repdigit_km','century_km'].includes(e.condition)?-1:e.max!==null?e.max-e.min:Infinity}
function nextEvent(mm,history,found,randomCount,hour=new Date().getHours()){
 if(history.length>=randomCount)return null;
 const usedIds=new Set(history),seen=new Set(found),last=history.at(-1)??null;
 const pool=EVENTS.filter(e=>!usedIds.has(e.id)&&eligible(e,mm,last,hour));
 const needsVariety=!EVENTS.some(e=>usedIds.has(e.id)&&!isParity(e));
 const choices=needsVariety&&history.length===randomCount-1?pool.filter(e=>!isParity(e)):pool;
 const guaranteed=choices.filter(isDistanceEvent).sort((a,b)=>{
  const pa=distancePriority(a),pb=distancePriority(b);
  if(pa!==pb)return pa<pb?-1:1;
  return Number(seen.has(a.id))-Number(seen.has(b.id));
 });
 // Keep exact/narrow distance rules and undiscovered parity events ahead of the ordinary draw.
 if(guaranteed.some(e=>!isParity(e)))return guaranteed[0];
 // A matching second act can occupy the next slot, without growing the flight's slot budget.
 const secondAct=choices.find(e=>FESTIVAL_CHAIN[e.condition]===last);
 if(secondAct&&Math.random()<(seen.has(secondAct.id)?0.30:0.65))return secondAct;
 if(guaranteed.some(e=>!seen.has(e.id)))return guaranteed[0];
 const blue=last==='red_oni_swing'&&choices.find(e=>e.id==='blue_oni_swing');
 if(blue&&Math.random()<C.blueOniFollowupChance)return blue;
 // Time, distance, and preceding-event requirements still apply before discovery weighting.
 const undiscovered=choices.filter(e=>e.weight>0&&!isDistanceEvent(e)&&!seen.has(e.id));
 if(undiscovered.length&&Math.random()<C.discoveryChance){
  const highest=Math.max(0,...undiscovered.map(e=>e.minKm||0));
  return weighted(undiscovered,e=>e.weight*(e.minKm?(e.minKm===highest?6:2):1));
 }
 const follow=choices.find(e=>e.condition==='after_baseball'||e.condition==='after_chabudai');
 if(follow&&history.length<randomCount-1&&Math.random()<C.followupChance)return follow;
 if(guaranteed.length)return guaranteed[0];
 const long=choices.filter(e=>e.group==='long');
 if(long.length&&Math.random()<C.longPoolChance){
  const highest=Math.max(...long.map(e=>e.minKm));
  return weighted(long,e=>e.weight*(e.minKm===highest?3:1));
 }
 return drawWeightedPool(choices.filter(e=>e.group!=='long'&&!isDistanceEvent(e)&&e.weight>0));
}
function planFlight(base,found,randomCount,hour=new Date().getHours()){
 const events=[],history=[];let distance=base;
 for(let i=0;i<C.maxEvents;i++){
  const e=nextEvent(distance,history,found,randomCount,hour);
  if(!e)break;
  const before=distance;
  distance=distance*BigInt(e.bp)/10000n;
  events.push({e,before,after:distance});
  history.push(e.id);
 }
 return {events,distance};
}
function drawWeightedPool(random){
 const old=random.filter(e=>e.legacy),fresh=random.filter(e=>!e.legacy);
 if(!old.length&&!fresh.length)return null;
 const group=!old.length?fresh:!fresh.length?old:Math.random()<C.newPoolChance?fresh:old;
 return weighted(group,e=>e.weight);
}
function multiplierText(bp){const n=BigInt(bp);const whole=n/10000n,frac=(n%10000n).toString().padStart(4,'0').replace(/0{1,2}$/,'');return `${fmt(whole)}.${frac.padEnd(2,'0')}`}
function breakdown(p,t,c,s,base){
 const tapBP=10000n+BigInt(t)*BigInt(C.tapBP),chargeBP=10000+Math.round(c*C.chargeBP),swipeBP=10000+Math.round(s*C.swipeBP);
 const percent=c>=1?'MAX':`${(c*100).toFixed(2).replace(/\.?0+$/,'')}%`;
 return [`基礎 ${dist(p*1000n)}`,`連打 ${multiplierText(tapBP)}倍（${fmt(t)}回）`,`チャージ ${multiplierText(chargeBP)}倍（${percent}）`,`スワイプ ${multiplierText(swipeBP)}倍`,`イベント前 ${dist(base)}`];
}
function renderBreakdown(p,t,c,s,base,final){const parts=breakdown(p,t,c,s,base),box=$('distanceBreakdown');box.replaceChildren();const title=document.createElement('h3');title.textContent='飛距離の内訳';box.append(title);const formula=document.createElement('div');formula.className='distanceFormula';parts.forEach((part,i)=>{const line=document.createElement('div');line.textContent=(i===0?'':i===4?'＝ ':'× ')+part;formula.append(line)});box.append(formula);const total=document.createElement('div');total.className='distanceTotal';total.textContent=`イベントによる追加 +${dist(final-base)} → 最終 ${dist(final)}`;box.append(total)}
function animate(from,to,ms,k){return new Promise(resolve=>{const start=performance.now();function frame(t){if(k!==token){resolve(false);return}const f=clamp((t-start)/ms,0,1);$('flightDistance').textContent=dist(from+(to-from)*BigInt(Math.round(f*10000))/10000n);if(f>=1)resolve(true);else raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame)})}
function row(text,right){let r=document.createElement('div');r.className='eventRow';let a=document.createElement('span');a.textContent=text;r.append(a);if(right){let b=document.createElement('strong');b.textContent=right;r.append(b)}$('resultDetails').append(r);return a}
async function launch(swipe,demo=null){if(phase!=='charge')return;updateCharge(performance.now());cancelAnimationFrame(raf);stopChargeSound();hold=null;presses.clear();phase='flight';let k=++token,p=used(),roundTaps=taps,roundCharge=charge,base=demo?.base??baseDistance(p,roundTaps,roundCharge,swipe),count=weighted([1,2,3,4,5],i=>C.countWeights[i-1]),{events,distance}=demo??planFlight(base,S.found,count),bestBefore=S.best;launchFist();$('bagImage').src='assets/side.png';$('launchArena').classList.add('flying');$('flightDistance').hidden=false;$('flightDistance').textContent='0 m';$('meter').hidden=true;status('飛行中','ぶっとべ！','飛行中…');beep('launch');if(!await animate(0n,base,C.flightMs,k))return;for(let i=0;i<events.length;i++){const {e,before,after}=events[i];phase='event';eventScene(e,after-before);status(`イベント ${i+1} / ${events.length}`,'追撃！','+'+dist(after-before));beep('event');if(!await animate(before,after,C.eventMs,k))return}phase='landing';clearEvent();$('launchArena').classList.remove('flying');$('launchArena').classList.add('landed');$('eventToast').hidden=true;status('着地','着地！','記録確定');await new Promise(r=>setTimeout(r,C.landMs));if(k!==token)return;let newIds=new Set();if(!demo){for(let x of events){if(!S.found.includes(x.e.id)){S.found.push(x.e.id);newIds.add(x.e.id)}}S.launches++;S.totalDistance+=distance;S.mostTaps=Math.max(S.mostTaps,taps);if(distance>S.best||(distance===S.best&&!S.bestReplay&&distance>0n)){S.best=distance;S.bestReplay={base,distance,events:events.map(({e,before,after})=>({id:e.id,before,after}))}}save();stats()}phase='result';lock(false);for(let id of ['roundLine','launchArena','playStatus'])$(id).hidden=true;$('result').hidden=false;$('phaseTag').textContent='結果';$('resultDistance').textContent=dist(distance);$('recordLabel').textContent=demo?'長距離デモ（記録なし）':(distance>bestBefore?'新記録！ / ':'')+'最高 '+dist(S.best);$('resultDetails').replaceChildren();if(demo)row('試し飛ばしの開始距離',dist(base));else renderBreakdown(p,roundTaps,roundCharge,swipe,base,distance);row(`追撃 ${events.length}連鎖！`);let marked=new Set();for(let {e,before,after} of events){let a=row(e.icon+' '+e.name,`×${e.bp/10000} / +${dist(after-before)}`);if(newIds.has(e.id)&&!marked.has(e.id)){let b=document.createElement('span');b.className='new';b.textContent=' NEW';a.append(b);marked.add(e.id)}}if(newIds.size){let a=row(`新規登録 ${newIds.size}種類！ 最大鍛錬量 +${maxGain()}`);a.id='discovery'}window.scrollTo(0,0)}
// Save the original distances, not a random seed or recalculated multipliers.
function readReplay(raw,best){
 if(!raw||!Array.isArray(raw.events)||raw.events.length>C.maxEvents||best<=0n)return null;
 const base=big(raw.base),distance=big(raw.distance);
 if(base<=0n||distance!==best)return null;
 let current=base;
 const events=[];
 for(const step of raw.events){
  const e=EVENTS.find(e=>e.id===step?.id),before=big(step?.before),after=big(step?.after);
  if(!e||before!==current||after<before)return null;
  events.push({id:e.id,before,after});current=after;
 }
 return current===distance?{base,distance,events}:null;
}
let replayRun=0,replayRaf=0,replayResolve=null,replayView=null;
function stopReplay(){
 replayRun++;cancelAnimationFrame(replayRaf);replayResolve?.(false);replayResolve=null;
}
function replayDistance(el,from,to,ms){
 return new Promise(resolve=>{
  replayResolve=resolve;
  const start=performance.now();
  function frame(t){
   const f=clamp((t-start)/ms,0,1);
   el.textContent=dist(from+(to-from)*BigInt(Math.round(f*10000))/10000n);
   if(f>=1){replayResolve=null;resolve(true)}else replayRaf=requestAnimationFrame(frame);
  }
  replayRaf=requestAnimationFrame(frame);
 });
}
function makeReplayView(){
 const arena=$('launchArena').cloneNode(true),nodes={};
 for(const el of [arena,...arena.querySelectorAll('[id]')]){
  nodes[el.id]=el;el.classList.add('replay-'+el.id);el.removeAttribute('id');
 }
 const bag=document.createElement('div');
 bag.className='target bag';bag.append(nodes.bagImage);nodes.bag.replaceWith(bag);
 nodes.bagFx.replaceChildren();
 arena.hidden=false;arena.setAttribute('aria-hidden','true');
 $('replayStage').replaceChildren(arena);
 return id=>nodes[id];
}
async function playReplay(){
 stopReplay();
 const replay=S.bestReplay,info=$('replayStatus'),log=$('replayLog'),stage=$('replayStage'),again=$('againReplay'),k=replayRun;
 log.replaceChildren();log.hidden=true;stage.hidden=true;again.hidden=true;
 if(!replay){
  info.textContent=S.best>0n?'これまでの最高飛距離はそのまま。次に最高記録を更新すると、飛び方も保存されます。':'まだ飛行記録がありません。まずは一発、ぶっとばそう！';
  return;
 }
 replayView??=makeReplayView();
 const view=replayView,arena=view('launchArena'),counter=view('flightDistance');
 const addLine=text=>{const li=document.createElement('li');li.textContent=text;log.append(li)};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const advance=async(from,to,ms)=>{
  if(reduce){counter.textContent=dist(to);await new Promise(r=>setTimeout(r,ms/2));return k===replayRun}
  return await replayDistance(counter,from,to,ms)&&k===replayRun;
 };
 stage.hidden=false;log.hidden=false;clearEvent(view);
 arena.classList.remove('landed','flying');
 view('bagImage').src='assets/side.png';counter.hidden=false;counter.textContent='0 m';
 void arena.offsetWidth;arena.classList.add('flying');
 info.textContent='飛行中…';
 addLine('スタート：'+dist(replay.base));beep('launch');
 if(!await advance(0n,replay.base,1800))return;
 for(let i=0;i<replay.events.length;i++){
  const {id,before,after}=replay.events[i],e=EVENTS.find(x=>x.id===id);
  info.textContent='追撃 '+(i+1)+' / '+replay.events.length+'：'+e.name;
  eventScene(e,after-before,view);beep('event');
  addLine(e.icon+' '+e.name+'  +'+dist(after-before)+' → '+dist(after));
  if(!await advance(before,after,850))return;
 }
 clearEvent(view);arena.classList.remove('flying');arena.classList.add('landed');
 info.textContent='着地！ 最高飛距離 '+dist(replay.distance);again.hidden=false;
}
$('bestReplay').onclick=()=>{if(busy())return;$('replayDialog').showModal();void playReplay()};
$('closeReplay').onclick=()=>$('replayDialog').close();
$('replayDialog').addEventListener('close',()=>{stopReplay();$('bestReplay').focus({preventScroll:true})});
$('againReplay').onclick=()=>{$('closeReplay').focus();void playReplay()};
function commitPower(){if(phase!=='ready')return;let v=$('usePower').value.trim();if(/^\d+$/.test(v)){let n=big(v,1n);S.use=n<1n?1n:n>S.power?S.power:n;save()}powerUI()}
$('rock').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();if(rockActive.has(e.pointerId))return;rockActive.add(e.pointerId);try{$('rock').setPointerCapture(e.pointerId)}catch{}audioInit();punch(e,$('rock'),$('rockZone'),$('rockFx'))});for(let t of ['pointerup','pointercancel','lostpointercapture'])$('rock').addEventListener(t,e=>rockActive.delete(e.pointerId));$('rock').addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)&&!e.repeat){e.preventDefault();audioInit();punch(null,$('rock'),$('rockZone'),$('rockFx'))}});
$('launchArena').addEventListener('pointerdown',e=>{if(phase==='charge'||e.target.closest('#bag'))bagDown(e)});$('launchArena').addEventListener('pointermove',bagMove);for(let t of ['pointerup','pointercancel','lostpointercapture'])$('launchArena').addEventListener(t,bagEnd);for(let e of [$('rockZone'),$('launchArena')])e.addEventListener('contextmenu',x=>x.preventDefault());
document.querySelectorAll('nav button').forEach(x=>x.onclick=()=>show(x.dataset.screen));$('goFly').onclick=()=>show('launch');$('retry').onclick=()=>{reset();window.scrollTo(0,0)};$('resultTrain').onclick=()=>{reset();show('train')};$('settings').onclick=()=>show('options');$('backOptions').onclick=()=>show(previous);$('usePower').onchange=commitPower;$('usePower').onkeydown=e=>{if(e.key==='Enter'){commitPower();$('usePower').blur()}};$('maxPower').onclick=()=>{S.use=null;save();powerUI()};$('gainInput').onchange=()=>{let n=Number($('gainInput').value);if(Number.isFinite(n)&&n>=1){S.gain=clamp(Math.floor(n),1,maxGain());save();stats()}options()};$('maxGain').onclick=()=>{S.gain=null;save();stats();options()};$('sound').onchange=()=>{S.sound=$('sound').checked;audioEpoch++;stopChargeSound();save();if(S.sound)audioInit();else if(audio){for(const o of voices)try{o.stop()}catch{}voices.clear();audio.suspend().catch(()=>{})}};document.addEventListener('pointerdown',()=>{if(S.sound)audioInit()},{capture:true});document.addEventListener('pointerup',()=>{if(S.sound){if(audio&&audio.state!=='running')audio.resume().catch(()=>{});else audioInit()}},{capture:true});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(hold){updateCharge(performance.now());held=charge*C.chargeMs;hold=null;cancelAnimationFrame(raf)}presses.clear();active.clear();rockActive.clear();stopChargeSound()}});
stats();fitBestDistance();if(typeof ResizeObserver==='function'){const recordSize=new ResizeObserver(fitBestDistance);recordSize.observe($('best').parentElement)}else window.addEventListener('resize',fitBestDistance);reset();save();show('train');if(preview)$('offlineStatus').textContent='単体HTMLプレビュー（PWAインストールはZIP版）';else if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offlineStatus').textContent='オフライン準備済み'}).catch(()=>{$('offlineStatus').textContent='オフライン準備に失敗しました。再読み込みしてください。'});else $('offlineStatus').textContent='PWAはHTTPSまたはlocalhostで利用できます。';
