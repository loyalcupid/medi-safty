import { ChecklistSectionData } from "../types";

export const checklistsData: ChecklistSectionData[] = [
  {
    id: "care",
    title: "우리 집에도 간병이 찾아온다면",
    description: "부모님이나 가족에게 갑자기 간병이 필요해지면 가족 역할, 비용, 장기요양, 병원 치료까지 빠르게 정리해야 합니다.",
    icon: "HeartHandshake",
    categories: ["간병 준비"],
    ctaText: "간병 준비 자세히 상담받기",
    items: [
      { id: "care-1", text: "누가 주 보호자가 될지 정해야 합니다." },
      { id: "care-2", text: "간병 기간을 짧게 볼지, 장기전으로 볼지 판단해야 합니다." },
      { id: "care-3", text: "가족이 직접 간병할 수 있는 한계를 인정해야 합니다." },
      { id: "care-4", text: "월 간병비를 숫자로 계산하고 간병비 보험 준비내역도 확인합니다." },
      { id: "care-5", text: "장기요양등급 신청 가능성을 바로 확인해야 합니다." },
      { id: "care-6", text: "병원 치료와 생활 돌봄을 분리해서 봐야 합니다." },
      { id: "care-7", text: "가족회의를 감정 싸움 전에 먼저 해야 합니다." }
    ]
  },
  {
    id: "cancer",
    title: "암이 걱정된다면 어떻게 대비해야 할까요?",
    description: "암은 진단 전 준비와 진단 후 대응이 다릅니다. 현재 상황에 맞는 체크리스트를 확인해보세요.",
    icon: "ShieldAlert",
    categories: ["암 대비"],
    ctaText: "암 대비 상세 상담받기",
    isMultiCase: true,
    case1Title: "Case 1. 혹시 나에게도 암이 생길까 불안하다면",
    case2Title: "Case 2. 암 진단을 이미 받았다면",
    items: {
      case1: [
        { id: "cancer1-1", text: "내 몸에 맞는 암 검진을 정기적으로 받으세요." },
        { id: "cancer1-2", text: "가족력, 과거 병력, 최근 증상을 확인해보세요." },
        { id: "cancer1-3", text: "암보험 진단비, 실손보험, 수술비 보장 등을 점검해보세요." },
        { id: "cancer1-4", text: "암 진단 시 갈 병원 루트를 미리 정해놓으세요." },
        { id: "cancer1-5", text: "치료비 외에 간병비, 생활비까지 계산해야 합니다." },
        { id: "cancer1-6", text: "치료 후의 회복, 재활, 영양관리 계획도 미리 세우세요." },
        { id: "cancer1-7", text: "치료 과정 중 가족의 역할과 의사결정 구조를 정하세요." }
      ],
      case2: [
        { id: "cancer2-1", text: "암의 정확한 진단명과 병기를 확인해야 합니다." },
        { id: "cancer2-2", text: "수술·항암약물·방사선 중 치료 순서를 확인해야 합니다." },
        { id: "cancer2-3", text: "상급병원 또는 암 전문센터 2차 소견을 검토해야 합니다." },
        { id: "cancer2-4", text: "암 산정특례 등록 여부를 즉시 확인해야 합니다." },
        { id: "cancer2-5", text: "보험금 청구에 필요한 서류를 처음부터 모아야 합니다." },
        { id: "cancer2-6", text: "치료 중 부작용·생활관리·간병 문제를 같이 준비해야 합니다." },
        { id: "cancer2-7", text: "재발·전이·추적검사 계획을 치료 시작 전부터 확인해야 합니다." }
      ]
    }
  },
  {
    id: "injury",
    title: "일상생활 중 상해 사고가 생겼다면",
    description: "낙상, 골절, 인대 파열, 타박상 등은 초기 대응과 치료 후 서류 관리가 중요합니다.",
    icon: "Activity",
    categories: ["상해 사고 보상"],
    ctaText: "상해 사고 보상 가능성 확인하기",
    items: [
      { id: "injury-1", text: "다치지 않도록 평소에 스트레칭으로 몸을 유연하게 유지합니다." },
      { id: "injury-2", text: "혹시 모를 사고에 대비한 응급키트를 준비해 놓습니다." },
      { id: "injury-3", text: "낙상·미끄럼 사고를 예방하는 환경을 만들어 놓습니다." },
      { id: "injury-4", text: "상처·출혈은 세척·압박·보호 순서로 대응합니다." },
      { id: "injury-5", text: "삠·타박상·골절 의심 시 움직이지 말고 고정합니다." },
      { id: "injury-6", text: "치료 후에는 영수증, 진료기록지, 진단서 등 보험청구서류를 잘 챙겨둡니다." },
      { id: "injury-7", text: "골절, 인대 파열 등은 후유장해보험 청구가 가능한지도 확인합니다." }
    ]
  },
  {
    id: "health",
    title: "건강검진을 받을 예정이라면",
    description: "건강검진은 단순히 받는 것보다 내 상태와 목적에 맞게 선택하고, 결과를 제대로 관리하는 것이 중요합니다.",
    icon: "Stethoscope",
    categories: ["건강검진 상담"],
    ctaText: "건강검진 상담 신청하기",
    items: [
      { id: "health-1", text: "가족력과 나의 건강 컨디션을 먼저 체크하세요." },
      { id: "health-2", text: "검진 목적을 명확히 정리해보세요." },
      { id: "health-3", text: "중점적으로 받고 싶은 부위를 중심으로 검진 비용 예산을 잡으세요." },
      { id: "health-4", text: "복용약의 조정 여부를 확인하세요." },
      { id: "health-5", text: "내시경의 수면 여부를 미리 결정해두세요." },
      { id: "health-6", text: "가지고 있는 보험을 점검하고 필요하면 미리 보완하세요." },
      { id: "health-7", text: "검진결과에 대한 상담과 사후 관리가 중요합니다." }
    ]
  },
  {
    id: "retirement",
    title: "노후 준비, 무엇부터 해야 할까요?",
    description: "노후 준비는 연금만으로 끝나지 않습니다. 생활비, 의료비, 간병비, 주거비, 상속 문제까지 함께 봐야 합니다.",
    icon: "Sparkles",
    categories: ["노후 준비"],
    ctaText: "노후 준비 상담받기",
    items: [
      { id: "retirement-1", text: "월 생활비를 숫자로 계산해서 적어보세요." },
      { id: "retirement-2", text: "국민연금·퇴직연금·개인연금 각각의 준비상태를 알아보세요." },
      { id: "retirement-3", text: "의료비와 간병비는 별도로 준비하세요." },
      { id: "retirement-4", text: "노후 주거 및 주거비를 미리 점검하세요." },
      { id: "retirement-5", text: "은퇴 후 현금흐름을 충분히 준비하세요." },
      { id: "retirement-6", text: "상속 및 증여 문제를 미리 정리해두세요." },
      { id: "retirement-7", text: "건강 루틴, 인간관계, 여가 활용에 대한 준비가 필요합니다." }
    ]
  }
];
