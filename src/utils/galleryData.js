import { STYLES, MOODS, RATIO_SIZES, RATIOS } from './constants'

const authors = [
  { name: '星尘旅人', avatar: '🌟' },
  { name: '月光织梦者', avatar: '🌙' },
  { name: '云端漫步者', avatar: '☁️' },
  { name: '深海梦游者', avatar: '🌊' },
  { name: '森林精灵', avatar: '🌿' },
  { name: '时光收藏家', avatar: '⏳' },
  { name: '彩虹捕手', avatar: '🌈' },
  { name: '星河画师', avatar: '🎨' },
  { name: '梦境诗人', avatar: '📝' },
  { name: '幻影骑士', avatar: '⚔️' },
  { name: '琉璃水母', avatar: '🪼' },
  { name: '极光守望者', avatar: '🌌' }
]

const dreamTitles = [
  '漂浮图书馆',
  '云端漫步',
  '糖果森林',
  '月光城堡',
  '星河瀑布',
  '水晶洞穴',
  '蝴蝶之梦',
  '时间回廊',
  '花海尽头',
  '梦境之桥',
  '霓虹都市',
  '海底王国',
  '魔法学院',
  '天空之城',
  '镜中迷宫',
  '落日草原',
  '极光之夜',
  '樱花雨巷',
  '星空列车',
  '萤火之森',
  '云端岛屿',
  '时光沙漏',
  '梦境花园',
  '星尘海洋'
]

const dreamPrompts = [
  '一座漂浮在云端的古老图书馆，无数书籍在空中自由飘动，温暖的金色光芒从书页间洒落，梦幻的氛围，柔和的光线',
  '漫步在柔软的云朵之上，脚下是翻腾的云海，远处的天空被霞光染成粉紫色，梦幻而宁静',
  '一片由糖果组成的奇幻森林，树干是巧克力，树叶是薄荷糖，花朵是棉花糖，空气中弥漫着甜蜜的气息',
  '月光下的古老城堡，塔尖闪烁着星光，藤蔓缠绕着石墙，神秘而浪漫的氛围',
  '从星空倾泻而下的银河瀑布，水花化作点点繁星，周围是梦幻的紫光，神秘而壮丽',
  '深藏在山脉中的水晶洞穴，无数水晶散发着柔和的光芒，折射出七彩的光晕，梦幻而神秘',
  '一只巨大的彩虹蝴蝶载着我飞过花海，翅膀上的鳞粉闪烁着星光，空气中弥漫着花香',
  '一条通往过去的时光回廊，两侧是无数的记忆画面，暖黄色的灯光，怀旧而温馨',
  '无边无际的花海尽头，有一座发光的小木屋，夕阳的余晖洒在花海上，温暖而宁静',
  '一座横跨云海的彩虹桥，桥的另一端是云雾缭绕的仙境，梦幻而神秘',
  '赛博朋克风格的霓虹都市，雨夜的街道反射着五彩的灯光，未来感十足，神秘而迷人',
  '深海中的亚特兰蒂斯王国，珊瑚城堡散发着柔和的蓝光，五彩的鱼群穿梭其中',
  '一座漂浮在云端的魔法学院，尖塔上缠绕着魔法光带，学生们骑着扫帚在空中飞行',
  '漂浮在云端的天空之城，花园和喷泉点缀其间，白色的建筑在阳光下闪闪发光',
  '一个全是镜子的迷宫，每一面镜子都映照出不同的自己，神秘而迷失的感觉',
  '金色的落日洒在无尽的草原上，风吹过草浪，远处有几棵孤独的树，宁静而壮美',
  '北极夜空中舞动的极光，绿色和紫色的光带在星空中流转，地面是皑皑白雪',
  '樱花纷飞的古老小巷，石板路被花瓣覆盖，暖黄色的灯笼，浪漫而诗意',
  '一列行驶在星空中的银河列车，窗外是流转的星云和星辰，梦幻而浪漫',
  '夏夜的森林中无数萤火虫在飞舞，形成一条光的河流，神秘而浪漫',
  '漂浮在云端的热带岛屿，白色的沙滩和清澈的海水，彩虹色的贝壳散布在岸边',
  '一个巨大的时光沙漏，金色的沙粒缓缓落下，每一粒沙子都承载着一段记忆',
  '一座被施了魔法的花园，花朵会唱歌，蝴蝶会说话，空气中弥漫着魔法的气息',
  '一片由星尘组成的海洋，海浪闪烁着银光，远处的地平线与星空融为一体'
]

function generateImageUrl(prompt, seed, ratio = '16:9') {
  const size = RATIO_SIZES[ratio] || RATIO_SIZES['16:9']
  const encodedPrompt = encodeURIComponent(prompt)
  const baseUrl = import.meta.env.VITE_IMAGE_API_URL || 'https://image.pollinations.ai'
  return `${baseUrl}/prompt/${encodedPrompt}?width=${size.w}&height=${size.h}&seed=${seed}&model=flux&enhance=true&nologo=true`
}

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateGalleryData() {
  const data = []
  const now = Date.now()

  for (let i = 0; i < 12; i++) {
    const style = getRandomItem(STYLES)
    const mood = getRandomItem(MOODS)
    const author = authors[i % authors.length]
    const ratio = getRandomItem(RATIOS).value
    
    data.push({
      id: `dream-${i + 1}`,
      title: dreamTitles[i],
      prompt: dreamPrompts[i],
      imageUrl: generateImageUrl(dreamPrompts[i] + ', ' + style.prompt, i + 100, ratio),
      author: author.name,
      authorAvatar: author.avatar,
      style: style.id,
      styleName: style.name,
      styleIcon: style.icon,
      mood: mood.value,
      moodLabel: mood.label,
      moodColor: mood.color,
      ratio: ratio,
      likes: Math.floor(Math.random() * 500) + 20,
      createdAt: new Date(now - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      isPublic: true
    })
  }

  return data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export const galleryData = generateGalleryData()

export function getGalleryData() {
  return galleryData
}

export function getDreamById(id) {
  return galleryData.find(dream => dream.id === id)
}

export function filterDreams({ style, mood, sortBy = 'latest' }) {
  let filtered = [...galleryData]

  if (style && style !== 'all') {
    filtered = filtered.filter(dream => dream.style === style)
  }

  if (mood && mood !== 'all') {
    filtered = filtered.filter(dream => dream.mood === mood)
  }

  if (sortBy === 'latest') {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } else if (sortBy === 'hottest') {
    filtered.sort((a, b) => b.likes - a.likes)
  }

  return filtered
}
