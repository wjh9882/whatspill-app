export type FontScale = 'normal' | 'large' | 'xlarge'

export const FONT_SCALES: { id: FontScale; label: string; value: number }[] = [
  { id: 'normal', label: '보통', value: 1 },
  { id: 'large', label: '크게', value: 1.15 },
  { id: 'xlarge', label: '아주 크게', value: 1.3 },
]

export type TabId = 'home' | 'favorites' | 'settings'

export type InfoItem = { title: string; body: string }

export type BBox = { x: number; y: number; width: number; height: number }

export type Drug = {
  id: string
  code?: string
  name: string
  match: number
  brand: string
  image: string
  shape?: string
  imprint?: string
  color?: string
  apiStatus?: string
  lowConfidence?: boolean
  bbox?: BBox
  ingredients: InfoItem[]
  efficacy: InfoItem[]
  dosage: InfoItem[]
  cautions: InfoItem[]
}

export const DRUGS: Drug[] = [
  {
    id: 'rosuvamibe',
    name: '로수바미브정 10/20mg',
    match: 96.4,
    brand: '크레스토 · 로수젯 계열 (콜레스테롤 조절제)',
    image: '/images/rosuvamibe.png',
    imprint: 'RSZ / 10',
    color: '하양',
    shape: '원형',
    ingredients: [
      { title: '에제티미브 10mg', body: '소장에서 콜레스테롤이 흡수되는 것을 막아 혈중 LDL 콜레스테롤을 낮춰요.' },
      {
        title: '로수바스타틴칼슘 20.8mg (로수바스타틴으로서 20mg)',
        body: '간에서 콜레스테롤을 만드는 효소(HMG-CoA 환원효소)를 억제하는 스타틴 계열 성분이에요.',
      },
      { title: '분류', body: '동맥경화용제 · 전문의약품' },
    ],
    efficacy: [
      {
        title: '원발성 고콜레스테롤혈증',
        body: '식이요법으로 충분히 조절되지 않는 이형접합 가족형 및 비가족형 고콜레스테롤혈증 환자의 총콜레스테롤, LDL 콜레스테롤 감소에 사용해요.',
      },
      {
        title: '두 가지 작용을 한 알로',
        body: '흡수 억제(에제티미브)와 합성 억제(로수바스타틴)를 동시에 해서 단일 성분보다 LDL 콜레스테롤을 더 크게 낮출 수 있어요.',
      },
    ],
    dosage: [
      { title: '1일 1회 1정', body: '식사와 관계없이 매일 같은 시간에 물과 함께 복용하세요.' },
      { title: '식이요법 병행', body: '복용 중에도 저지방 식단과 꾸준한 운동을 함께 유지하는 것이 좋아요.' },
      { title: '복용을 잊었다면', body: '생각난 즉시 복용하되, 다음 복용 시간이 가까우면 건너뛰고 두 배로 먹지 마세요.' },
    ],
    cautions: [
      {
        title: '근육 이상 증상',
        body: '설명할 수 없는 근육통, 근육 약화, 짙은 색 소변이 나타나면 복용을 멈추고 바로 의사와 상담하세요. (횡문근융해증 가능성)',
      },
      { title: '복용 금지', body: '활동성 간질환 환자, 임부 및 수유부, 시클로스포린 복용 환자는 복용하면 안 돼요.' },
      { title: '정기 검사', body: '복용 중에는 간 기능 검사를 정기적으로 받는 것이 권장돼요.' },
      { title: '함께 먹는 약', body: '와파린, 제산제, 피브레이트 계열 약을 복용 중이라면 반드시 의사·약사에게 알려주세요.' },
    ],
  },
  {
    id: 'cholinate',
    name: '콜리네이트연질캡슐 400mg',
    match: 92.1,
    brand: '글리아티린 계열 (뇌혈관 · 인지기능 개선제)',
    image: '/images/cholinate.png',
    imprint: 'C / 400',
    color: '노랑',
    shape: '타원형',
    ingredients: [
      {
        title: '콜린알포세레이트 400mg',
        body: '뇌 신경전달물질인 아세틸콜린의 원료가 되어 뇌세포 간 신호 전달을 돕는 성분이에요.',
      },
      { title: '분류', body: '기타의 중추신경용약 · 전문의약품' },
    ],
    efficacy: [
      {
        title: '뇌혈관 결손에 의한 2차 증상',
        body: '변성 또는 퇴행성 뇌기질성 정신증후군으로 인한 기억력 저하, 착란, 의욕 및 자발성 저하, 집중력 감소를 개선해요.',
      },
      { title: '감정 및 행동 변화', body: '정서불안, 자극과민성, 주위 무관심 같은 증상에 사용해요.' },
      { title: '노인성 가성 우울증', body: '노화와 관련된 가성 우울 증상 개선에도 처방돼요.' },
    ],
    dosage: [
      { title: '1회 1캡슐, 1일 2~3회', body: '성인 기준이며, 연령과 증상에 따라 의사가 용량을 조절할 수 있어요.' },
      { title: '식후 복용 권장', body: '위장 불편감을 줄이기 위해 식후에 충분한 물과 함께 복용하세요.' },
      { title: '캡슐째로', body: '연질캡슐은 깨물거나 터뜨리지 말고 그대로 삼키세요.' },
    ],
    cautions: [
      { title: '흔한 이상반응', body: '속쓰림, 구역, 두통, 어지러움, 불면이 나타날 수 있어요. 지속되면 의사와 상담하세요.' },
      { title: '임부 · 수유부', body: '안전성이 확립되지 않았으므로 의사와 상의 없이 복용하지 마세요.' },
      { title: '과민반응', body: '이 약 성분에 과민반응 이력이 있다면 복용하면 안 돼요.' },
      { title: '보관', body: '직사광선과 습기를 피해 실온(1~30℃)에 보관하세요. 캡슐이 녹아 붙을 수 있어요.' },
    ],
  },
]

export const getDrug = (id: string) => DRUGS.find((d) => d.id === id)

const DEMO_SCAN_EXTRAS: Drug[] = [
  {
    id: 'buspa',
    name: '보령부스파정 5mg',
    match: 99.1,
    brand: '항불안제 · 전문의약품',
    image: '/images/sample-pills.png',
    imprint: 'B / 5',
    color: '하양',
    shape: '장방형',
    ingredients: [
      { title: '부스피론염산염 5mg', body: '뇌의 세로토닌 수용체에 작용해 불안감을 가라앉히는 성분이에요.' },
      { title: '분류', body: '항불안제 · 전문의약품' },
    ],
    efficacy: [{ title: '불안장애', body: '불안, 긴장, 초조 같은 증상을 완화하는 데 사용해요.' }],
    dosage: [
      { title: '1회 5mg, 1일 3회', body: '성인 기준 초기 1회 5mg을 1일 3회 경구 투여하며, 증상에 따라 조절해요.' },
      { title: '규칙적 복용', body: '매일 일정한 간격으로 복용하고 자몽주스·알코올과 함께 먹지 마세요.' },
    ],
    cautions: [
      { title: '졸음 · 어지러움', body: '어지러움이 나타날 수 있으니 운전이나 기계 조작에 주의하세요.' },
      { title: '함께 먹는 약', body: '다른 신경계 약을 복용 중이라면 반드시 의사·약사에게 알려주세요.' },
    ],
  },
  {
    id: 'rabiet',
    name: '라비에트정 20mg',
    match: 94.2,
    brand: '파리에트 계열 (위식도역류질환 치료제)',
    image: '/images/sample-pills.png',
    imprint: 'R / 20',
    color: '노랑',
    shape: '원형',
    ingredients: [
      { title: '라베프라졸나트륨 20mg', body: '위벽에서 위산이 분비되는 마지막 단계(프로톤 펌프)를 억제해 위산을 줄여줘요.' },
      { title: '분류', body: '소화성궤양용제 · 전문의약품' },
    ],
    efficacy: [
      { title: '위식도역류질환 · 위궤양', body: '위산 역류로 인한 속쓰림, 위궤양, 십이지장궤양의 치료 및 증상 완화에 사용해요.' },
    ],
    dosage: [
      { title: '1일 1회 1정 (20mg)', body: '아침 식전에 충분한 물과 함께 통째로 삼켜 복용하세요.' },
      { title: '씹거나 부수지 마세요', body: '장용정이므로 정제를 씹거나 부수어 복용하면 약효가 떨어질 수 있어요.' },
    ],
    cautions: [
      { title: '간기능 주의', body: '중증 간기능 장애 환자 및 임부·수유부는 복용 전 의사·약사와 상의하세요.' },
      { title: '함께 먹는 약', body: '일부 항진균제나 항바이러스제의 흡수를 줄일 수 있으니 복용 중인 약을 알려주세요.' },
    ],
  },
]


const NOT_ADDED: InfoItem[] = [{ title: '', body: '아직 정보를 넣지 않았어요. 약사에게 확인해 주세요.' }]

const demoWithoutInfo = (id: string, name: string): Drug => ({
  id,
  name,
  match: 0,
  brand: '',
  image: '/images/sample-pills.png',
  ingredients: NOT_ADDED,
  efficacy: NOT_ADDED,
  dosage: NOT_ADDED,
  cautions: NOT_ADDED,
})

/** The four pills that are really in sample-pills.png (AI Hub K-001900-006563-016551-021771). */
export const DEMO_SCAN_DRUGS: Drug[] = [
  demoWithoutInfo('gabapentin', '동아가바펜틴정 800mg'),
  DEMO_SCAN_EXTRAS[1],
  demoWithoutInfo('code6563', '이름 미등록 약 (코드 6563)'),
  DEMO_SCAN_EXTRAS[0],
]

export type TimeSlot = { id: string; label: string; defaultTime: string }

export const TIME_SLOTS: TimeSlot[] = [
  { id: 'morning', label: '아침 식후', defaultTime: '08:30' },
  { id: 'lunch', label: '점심 식후', defaultTime: '12:30' },
  { id: 'dinner', label: '저녁 식후', defaultTime: '18:30' },
  { id: 'bedtime', label: '취침 전', defaultTime: '22:00' },
]

export type Alarm = {
  id: string
  drugId: string
  drugName: string
  slotLabel: string
  time: string
}

export const AGE_GROUPS = ['10대', '20대', '30대', '40대', '50대', '60대', '70대 이상']

export type Profile = { nickname: string; ageGroup: string; memo: string }
