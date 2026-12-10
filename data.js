/* 꿀템노트 PC 체크 · 작업/부품 기준 데이터 (제조사 공식 권장 기준 반영) */

window.KKULTEM_DATA = {
  cpuTiers: [
    { level: 1, label: "보급 4~6코어 (i3-14100 / R5 5500 급)", watts: 65, socketNote: "사무·웹·가벼운 영상 시청" },
    { level: 2, label: "표준 6코어 (R5 7500F / i5-14400F 급)", watts: 95, socketNote: "인기 온라인 게임·일반 편집" },
    { level: 3, label: "고클럭·X3D 8코어 (R7 7800X3D · 9800X3D / i5-14600K 급)", watts: 140, socketNote: "고주사율 FPS·스팀 AAA" },
    { level: 4, label: "다중코어 크리에이터 12코어 (R9 7900X · 9900X / Ultra 7 265K 급)", watts: 185, socketNote: "언리얼 컴파일·4K 영상편집" },
    { level: 5, label: "플래그십 16코어+ (R9 9950X / Ultra 9 285K 급)", watts: 230, socketNote: "대형 언리얼 빌드·로컬 AI·다중 렌더링" }
  ],
  gpuTiers: [
    { level: 0, label: "내장 그래픽 / 맥 애플실리콘 통합 GPU", vram: "공유 메모리", watts: 0, pcie5: false, lengthMm: 0 },
    { level: 1, label: "보급 외장 (RTX 4060 / 5060 급 · VRAM 8GB)", vram: "8GB", watts: 130, pcie5: false, lengthMm: 235 },
    { level: 2, label: "메인스트림 (RTX 4060 Ti 16GB / 5060 Ti 16GB / RX 7700 XT 급)", vram: "12~16GB", watts: 180, pcie5: false, lengthMm: 270 },
    { level: 3, label: "퍼포먼스 (RTX 4070 Super / 5070 / RX 9070 급 · 12~16GB)", vram: "12~16GB", watts: 250, pcie5: true, lengthMm: 295 },
    { level: 4, label: "하이엔드 (RTX 4070 Ti Super / 5070 Ti / 5080 급 · 16GB)", vram: "16GB", watts: 320, pcie5: true, lengthMm: 325 },
    { level: 5, label: "워크스테이션 · 로컬 AI 플래그십 (RTX 4090 / 5090 급 · 24~32GB)", vram: "24~32GB", watts: 520, pcie5: true, lengthMm: 355 }
  ],
  ssdTiers: [
    { level: 1, label: "NVMe PCIe 3.0·4.0 1TB (TLC 권장)" },
    { level: 2, label: "NVMe PCIe 4.0 디램 탑재 1~2TB" },
    { level: 3, label: "NVMe PCIe 4.0·5.0 2TB 이상 (작업 캐시·프로젝트 분리)" },
    { level: 4, label: "OS·모델 전용 NVMe 2TB + 4TB 보조 스토리지" }
  ],
  workloads: [
    {
      id: "llm_ai",
      label: "로컬 AI · LLM 추론 (GPT급 오픈웨이트)",
      aliases: ["gpt", "gpt5", "gpt6", "ai", "llm", "올라마", "ollama", "딥시크", "deepseek", "라마", "llama", "로컬ai", "로컬 ai", "인공지능", "파인튜닝", "vllm", "lmstudio"],
      category: "ai",
      tiers: {
        min: { cpu: 2, gpu: 2, ram: 16, ssd: 2, budget: "135~185만 원대" },
        rec: { cpu: 3, gpu: 4, ram: 32, ssd: 3, budget: "250~340만 원대" },
        high: { cpu: 5, gpu: 5, ram: 64, ssd: 4, budget: "480만 원 이상" }
      },
      bottleneck: "로컬 AI 추론의 핵심 병목은 시스템 램보다 GPU VRAM(16~24GB+)입니다. 7B~14B 실사용은 32GB 램으로 충분하며, 대형 모델 CPU 오프로딩 시 64GB+를 선택합니다.",
      guides: ["34", "35", "37"]
    },
    {
      id: "gen_ai",
      label: "이미지·영상 생성 AI (ComfyUI · Flux)",
      aliases: ["comfyui", "컴피", "스테이블", "diffusion", "flux", "플럭스", "이미지생성", "영상생성", "로라"],
      category: "ai",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 2, budget: "120~165만 원대" },
        rec: { cpu: 3, gpu: 3, ram: 32, ssd: 3, budget: "215~295만 원대" },
        high: { cpu: 4, gpu: 5, ram: 64, ssd: 4, budget: "430만 원 이상" }
      },
      bottleneck: "ComfyUI·Flux는 GPU VRAM 12~16GB(권장)와 시스템 램 32GB가 표준입니다. 초대형 영상 생성 모델·다중 노드 동시 적재 시에만 64GB 이상이 필요합니다.",
      guides: ["35", "33", "37"]
    },
    {
      id: "unreal",
      label: "언리얼 엔진 5 · 3D 게임 개발",
      aliases: ["언리얼", "언리얼5", "ue5", "unreal", "유니티", "unity", "게임개발", "셰이더", "라이트매스"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 2, budget: "115~155만 원대" },
        rec: { cpu: 4, gpu: 3, ram: 32, ssd: 3, budget: "210~285만 원대" },
        high: { cpu: 5, gpu: 4, ram: 64, ssd: 4, budget: "340~440만 원대" }
      },
      bottleneck: "에픽게임즈 공식 기준 UE5 실무 개발은 32GB 램과 다중코어 CPU·VRAM 12GB+ GPU가 표준이며, 64GB는 초대형 오픈월드·다중 시네마틱 빌드(여유 사양) 구간에 해당합니다.",
      guides: ["31", "36", "35"]
    },
    {
      id: "blender_cad",
      label: "블렌더 · 3D 렌더링 · CAD 설계",
      aliases: ["블렌더", "blender", "마야", "c4d", "시네마4d", "3d", "cad", "오토캐드", "캐드", "솔리드웍스", "인벤터", "라이노", "건축"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 1, budget: "105~145만 원대" },
        rec: { cpu: 3, gpu: 3, ram: 32, ssd: 2, budget: "190~260만 원대" },
        high: { cpu: 5, gpu: 4, ram: 64, ssd: 3, budget: "330~430만 원대" }
      },
      bottleneck: "블렌더 공식 권장 사양은 32GB 램과 8GB+ VRAM(RTX GPU)입니다. 대형 물리 시뮬레이션·초고폴리곤 씬에서만 64GB 이상이 필요합니다.",
      guides: ["33", "35", "36"]
    },
    {
      id: "video_4k",
      label: "4K 영상편집 · 색보정 (프리미어 · 다빈치)",
      aliases: ["4k", "영상편집", "프리미어", "다빈치", "리졸브", "에펙", "애프터이펙트", "파이널컷", "모션그래픽"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 2, budget: "110~150만 원대" },
        rec: { cpu: 4, gpu: 3, ram: 32, ssd: 3, budget: "210~280만 원대" },
        high: { cpu: 5, gpu: 4, ram: 64, ssd: 4, budget: "340~430만 원대" }
      },
      bottleneck: "프리미어·다빈치 4K 편집은 공식 권장 32GB 램과 디램 탑재 NVMe SSD(또는 40Gbps 외장 SSD)가 표준이며, 에펙 멀티프레임·RAW 합성 비중이 높을 때 64GB가 유리합니다.",
      guides: ["37", "36", "9"]
    },
    {
      id: "fhd_design",
      label: "FHD 유튜브 편집 · 포토샵 · 디자인",
      aliases: ["포토샵", "일러스트", "디자인", "유튜브", "쇼츠", "캡컷", "fhd", "클립", "인디자인"],
      category: "creator",
      tiers: {
        min: { cpu: 1, gpu: 0, ram: 16, ssd: 1, budget: "75~110만 원대" },
        rec: { cpu: 2, gpu: 1, ram: 16, ssd: 2, budget: "105~145만 원대" },
        high: { cpu: 3, gpu: 2, ram: 32, ssd: 2, budget: "160~210만 원대" }
      },
      bottleneck: "포토샵 다중 레이어와 FHD 컷 편집은 고가 GPU보다 16~32GB 듀얼 채널 램과 빠른 NVMe 캐시 공간에서 체감이 납니다.",
      guides: ["36", "37"]
    },
    {
      id: "fps_esports",
      label: "오버워치 2 · 발로란트 · 배그 고주사율",
      aliases: ["오버워치", "overwatch", "발로란트", "valorant", "배그", "배틀그라운드", "pubg", "apex", "에이펙스", "fps", "144hz", "240hz", "서든"],
      category: "esports",
      tiers: {
        min: { cpu: 1, gpu: 1, ram: 16, ssd: 1, budget: "85~115만 원대" },
        rec: { cpu: 2, gpu: 2, ram: 16, ssd: 2, budget: "135~185만 원대" },
        high: { cpu: 3, gpu: 3, ram: 32, ssd: 2, budget: "200~265만 원대" }
      },
      bottleneck: "오버워치 2 공식 권장은 8GB 램·보급 외장 GPU 수준이며, 윈도우 백그라운드 포함 실전 고주사율 방어에는 16GB 램과 X3D 등 L3 캐시가 큰 CPU가 핵심입니다.",
      guides: ["31", "35", "33"]
    },
    {
      id: "aaa_games",
      label: "스팀 AAA 고사양 게임 (사이버펑크 · 몬헌)",
      aliases: ["스팀", "aaa", "사이버펑크", "몬헌", "몬스터헌터", "엘든링", "호그와트", "검은신화", "오공", "gta", "스파이더맨"],
      category: "aaa",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 2, budget: "110~150만 원대" },
        rec: { cpu: 3, gpu: 3, ram: 32, ssd: 2, budget: "195~265만 원대" },
        high: { cpu: 4, gpu: 4, ram: 32, ssd: 3, budget: "290~380만 원대" }
      },
      bottleneck: "사이버펑크 2077 등 AAA 게임 공식 권장은 16GB 램이나, 레이트레이싱·QHD 고옵션과 멀티태스킹 기준 VRAM 12~16GB GPU와 32GB 램 구성이 안정적입니다.",
      guides: ["33", "35", "30"]
    },
    {
      id: "casual_rpg",
      label: "롤 · 메이플 · 로스트아크 · 피파",
      aliases: ["롤", "lol", "리그오브레전드", "메이플", "로아", "로스트아크", "피파", "fc온라인", "던파", "마인크래프트", "스타"],
      category: "esports",
      tiers: {
        min: { cpu: 1, gpu: 0, ram: 16, ssd: 1, budget: "65~95만 원대" },
        rec: { cpu: 2, gpu: 1, ram: 16, ssd: 2, budget: "95~135만 원대" },
        high: { cpu: 3, gpu: 2, ram: 32, ssd: 2, budget: "155~205만 원대" }
      },
      bottleneck: "로스트아크·메이플 같은 MMORPG는 16GB 듀얼 채널 램(브라우저·디스코드 병행 시 32GB)과 CPU 싱글코어 성능이 마을 프레임 유지에 유리합니다.",
      guides: ["36", "31"]
    },
    {
      id: "streaming",
      label: "원컴 게임 방송 · OBS 녹화 송출",
      aliases: ["방송", "치지직", "치직", "숲", "아프리카", "트위치", "유튜브라이브", "obs", "녹화", "스트리밍", "원컴"],
      category: "esports",
      tiers: {
        min: { cpu: 2, gpu: 2, ram: 16, ssd: 2, budget: "130~175만 원대" },
        rec: { cpu: 3, gpu: 3, ram: 32, ssd: 2, budget: "205~270만 원대" },
        high: { cpu: 4, gpu: 4, ram: 32, ssd: 3, budget: "295~380만 원대" }
      },
      bottleneck: "원컴 방송은 게임과 NVENC 인코딩·OBS·채팅 창을 동시에 돌리므로 32GB 램과 유전원 USB 허브 구성이 안정적입니다.",
      guides: ["23", "35", "36"]
    },
    {
      id: "dev_docker",
      label: "소프트웨어 개발 · 도커 · 가상머신",
      aliases: ["개발", "코딩", "파이썬", "python", "도커", "docker", "가상머신", "vm", "안드로이드", "xcode", "vscode", "인텔리제이"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 0, ram: 16, ssd: 2, budget: "85~120만 원대" },
        rec: { cpu: 3, gpu: 1, ram: 32, ssd: 3, budget: "145~200만 원대" },
        high: { cpu: 4, gpu: 2, ram: 64, ssd: 3, budget: "225~295만 원대" }
      },
      bottleneck: "일반 IDE·도커 개발 환경은 32GB 램과 고속 NVMe SSD로 충분하며, 다수 VM·안드로이드 에뮬레이터를 동시에 켤 때만 64GB로 확장합니다.",
      guides: ["34", "36", "9"]
    },
    {
      id: "office_hts",
      label: "주식 HTS · 다중 모니터 · 대용량 사무",
      aliases: ["주식", "hts", "차트", "엑셀", "사무", "문서", "재택", "웹서핑", "모니터", "듀얼모니터"],
      category: "office",
      tiers: {
        min: { cpu: 1, gpu: 0, ram: 16, ssd: 1, budget: "60~85만 원대" },
        rec: { cpu: 2, gpu: 0, ram: 16, ssd: 2, budget: "80~115만 원대" },
        high: { cpu: 3, gpu: 1, ram: 32, ssd: 2, budget: "125~170만 원대" }
      },
      bottleneck: "주식 HTS와 문서 작업은 그래픽카드 대신 16~32GB 듀얼 채널 램과 메인보드·도킹 포트 동시 모니터 출력 수가 중요합니다.",
      guides: ["36", "34", "23"]
    },
    {
      id: "audio_daw",
      label: "음악 작업(DAW) · 오디오 믹싱",
      aliases: ["음악", "미디", "큐베이스", "로직", "에이블톤", "daw", "작곡", "오디오", "가상악기"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 0, ram: 16, ssd: 2, budget: "85~125만 원대" },
        rec: { cpu: 4, gpu: 0, ram: 32, ssd: 3, budget: "140~195만 원대" },
        high: { cpu: 5, gpu: 1, ram: 64, ssd: 4, budget: "235~305만 원대" }
      },
      bottleneck: "일반 트랙 믹싱은 32GB 램과 저지연 다중코어 CPU가 표준이며, 대형 오케스트라 가상악기 샘플을 상시 메모리에 올릴 때 64GB를 씁니다.",
      guides: ["34", "23", "36"]
    },
    {
      id: "mac_mini",
      label: "맥미니 M4 / 소형 미니 PC 책상 셋업",
      aliases: ["맥미니", "mac", "m4", "미니pc", "미니 pc", "맥북", "애플실리콘", "작은책상"],
      category: "office",
      tiers: {
        min: { cpu: 2, gpu: 0, ram: 16, ssd: 1, budget: "85~115만 원대" },
        rec: { cpu: 3, gpu: 0, ram: 24, ssd: 2, budget: "120~185만 원대" },
        high: { cpu: 4, gpu: 0, ram: 32, ssd: 3, budget: "210~290만 원대" }
      },
      bottleneck: "맥미니 M4는 16GB가 기본 시작점이며 구매 후 메모리 증설이 불가해 영상·AI 병행 시 24~32GB 옵션과 USB4 외장 SSD 확장을 권장합니다.",
      guides: ["39", "28", "37", "34"]
    }
  ],
  customCategoryMap: {
    office: {
      min: { cpu: 1, gpu: 0, ram: 16, ssd: 1, budget: "60~90만 원대" },
      rec: { cpu: 2, gpu: 0, ram: 16, ssd: 2, budget: "80~115만 원대" },
      high: { cpu: 3, gpu: 1, ram: 32, ssd: 2, budget: "125~170만 원대" },
      note: "직접 입력하신 일반 작업 기준에 맞춰 다중 탭과 창 전환에서 끊기지 않는 CPU·16~32GB 메모리 중심으로 반영했습니다."
    },
    esports: {
      min: { cpu: 1, gpu: 1, ram: 16, ssd: 1, budget: "85~115만 원대" },
      rec: { cpu: 2, gpu: 2, ram: 16, ssd: 2, budget: "135~185만 원대" },
      high: { cpu: 3, gpu: 3, ram: 32, ssd: 2, budget: "200~265만 원대" },
      note: "직접 입력하신 온라인·FPS 게임을 기준으로 공식 권장(16GB 램)과 고주사율 유지에 유리한 CPU 캐시·외장 GPU를 조합했습니다."
    },
    aaa: {
      min: { cpu: 2, gpu: 1, ram: 16, ssd: 2, budget: "110~150만 원대" },
      rec: { cpu: 3, gpu: 3, ram: 32, ssd: 2, budget: "195~265만 원대" },
      high: { cpu: 4, gpu: 4, ram: 32, ssd: 3, budget: "290~380만 원대" },
      note: "직접 입력하신 고사양 3D 게임을 기준으로 VRAM 12~16GB 이상 외장 GPU와 32GB 듀얼 채널 램을 우선 확보했습니다."
    },
    creator: {
      min: { cpu: 2, gpu: 1, ram: 16, ssd: 2, budget: "115~155만 원대" },
      rec: { cpu: 4, gpu: 3, ram: 32, ssd: 3, budget: "210~285만 원대" },
      high: { cpu: 5, gpu: 4, ram: 64, ssd: 4, budget: "340~440만 원대" },
      note: "직접 입력하신 크리에이터·엔진 작업을 기준으로 공식 실무 권장인 다중코어 CPU·32GB 메모리·고속 NVMe 캐시 기준으로 반영했습니다."
    },
    ai: {
      min: { cpu: 2, gpu: 2, ram: 16, ssd: 2, budget: "135~185만 원대" },
      rec: { cpu: 3, gpu: 4, ram: 32, ssd: 3, budget: "250~340만 원대" },
      high: { cpu: 5, gpu: 5, ram: 64, ssd: 4, budget: "480만 원 이상" },
      note: "직접 입력하신 로컬 AI 작업은 모델 적재용 VRAM 크기(16~24GB+)가 핵심 병목이므로 GPU 등급을 최우선으로, 시스템 램은 32~64GB로 반영했습니다."
    }
  },
  blogGuides: {
    "9": { title: "SSD 확장 카드 고르는 법, M.2 NVMe 호환과 PCIe 슬롯 확인", url: "https://blog.naver.com/shyy7338/224482646773" },
    "23": { title: "유전원 USB 허브 고르는 법, 포트 전력과 케이블 길이 재기", url: "https://blog.naver.com/shyy7338/224496458595" },
    "28": { title: "맥미니 외장 SSD, 256GB로 버틸 때 속도 반토막 안 나는 기준", url: "https://blog.naver.com/shyy7338/224510898990" },
    "30": { title: "그래픽카드 보조전원, 8핀 Y자 케이블과 12V-2x6 차이 정리", url: "https://blog.naver.com/shyy7338/224503066841" },
    "31": { title: "CPU 소켓 종류, LGA1700·1851과 AM4·AM5 호환 한눈에", url: "https://blog.naver.com/shyy7338/224503069717" },
    "33": { title: "그래픽카드 크기, 길이·두께·옆판 여유까지 케이스 호환 체크", url: "https://blog.naver.com/shyy7338/224503080603" },
    "34": { title: "미니 PC 살 때 사무용과 로컬 AI 작업용 사양 기준이 다른 점", url: "https://blog.naver.com/shyy7338/224503083579" },
    "35": { title: "파워 용량 계산, 750W·850W ATX 3.1 어느 쪽이 적당할까", url: "https://blog.naver.com/shyy7338/224510120781" },
    "36": { title: "DDR4 DDR5 차이, 슬롯 홈부터 체감 차이까지 정리", url: "https://blog.naver.com/shyy7338/224507950669" },
    "37": { title: "외장 SSD 속도 안 나올 때, 병목 구간 3곳 피하기", url: "https://blog.naver.com/shyy7338/224507952046" },
    "39": { title: "맥미니 허브, M4 전용 독과 썬더볼트 허브 뭐가 다를까", url: "https://blog.naver.com/shyy7338/224510123693" },
    "40": { title: "메인보드 규격, ATX·mATX·ITX 크기와 케이스 호환 기준", url: "https://blog.naver.com/shyy7338/224509929693" },
    "41": { title: "HDMI DP 차이, 4K 고주사율·지싱크 모니터 연결 기준", url: "https://blog.naver.com/shyy7338/224509933085" },
    "42": { title: "NVMe 외장케이스 vs 완제품 외장 SSD, 어떤 쪽이 실속 있을까", url: "https://blog.naver.com/shyy7338/224509936403" },
    "45": { title: "공랭 수랭 차이, 케이스 호환과 CPU 발열별 선택 기준", url: "https://blog.naver.com/shyy7338/224510126784" },
    "46": { title: "DDR5 램 추천, 6000 CL30·CL36 차이와 호환 체크 3가지", url: "https://blog.naver.com/shyy7338/224510132634" },
    "47": { title: "파워 모듈러 일반 차이, 교체할 때 기존 케이블은?", url: "https://blog.naver.com/shyy7338/224510208999" }
  },
  cshop: {
    homeUrl: "https://cshop.naver.com/kkultemnote",
    productsUrl: "https://cshop.naver.com/kkultemnote/products",
    disclosure: "네이버 크리에이터샵·쇼핑 커넥트 활동의 일환으로, 링크를 통한 구매 발생 시 수수료를 제공받습니다."
  },
  cshopItems: [
    {
      id: "quokkasee_dock",
      name: "쿼카씨 맥미니 M4·M5·M6 도킹스테이션 멀티 USB허브 M.2 인클로저",
      reason: "맥미니 본체 아래 일체형 거치 · 허브와 M.2 NVMe 스토리지 동시 확장",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "satechi_hub",
      name: "사테치 맥미니 M6·M5 Pro·M4 스탠드 C타입허브 NVMe M.2 케이스",
      reason: "전면 USB·SD 접근성을 살린 스탠드형 맥미니 전용 독",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "acasis_tb4",
      name: "아카시스 TBU405PRO M1 썬더볼트4 40Gbps NVMe 외장 SSD 케이스",
      reason: "맥미니 후면 USB4·윈도우 썬더볼트4에서 40Gbps 대역폭을 끌어내는 쿨링 인클로저",
      url: "https://cshop.naver.com/kkultemnote/products"
    },
    {
      id: "ugreen_cm767",
      name: "유그린 USB3.2 Gen2 10Gbps M.2 NVMe SATA SSD 인클로저 CM767",
      reason: "남는 M.2 SSD를 알루미늄 방열 구조로 재활용하는 10Gbps 겸용 케이스",
      url: "https://cshop.naver.com/kkultemnote/products"
    },
    {
      id: "samsung_t7_1tb",
      name: "삼성전자 포터블 외장 SSD T7 정품 1TB (파우치 포함)",
      reason: "조립 없이 바로 쓰는 10Gbps 완제품 · 안정적인 발열 제어와 휴대성",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "samsung_t9_2tb",
      name: "삼성 외장 SSD T9 USB 3.2 Gen2x2 2TB 단품",
      reason: "윈도우 Gen2x2 직결 포트용 20Gbps 대용량 고속 외장 스토리지",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "micronix_850w",
      name: "마이크로닉스 Classic II 850W 80PLUS GOLD 풀모듈러 ATX 3.1",
      reason: "네이티브 12V-2x6 케이블 지원 · RTX 5070~5080급 주력 게이밍·작업용 추천",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "nzxt_1000w",
      name: "NZXT C1000 1000W 80PLUS 골드 풀모듈러 ATX 3.1 블랙",
      reason: "고전력 그래픽카드와 로컬 AI·렌더링 장시간 풀로드에 여유로운 1000W 정격",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "corsair_ddr5",
      name: "커세어 DDR5-6000 CL36 VENGEANCE 32GB (16GB×2장 세트)",
      reason: "AM5·LGA1851 플랫폼 권장 2장 듀얼 채널 구성 · 게임·언리얼·4K 작업 표준",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "samsung_990pro",
      name: "삼성전자 삼성 990 PRO M.2 NVMe SSD (정품)",
      reason: "디램(DRAM) 탑재 PCIe 4.0 고속 내장 SSD · 대용량 프로젝트·모델 캐시용",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "artmu_dp14",
      name: "아트뮤 VESA 인증 DP to DP 1.4 8K 케이블 메탈 2m",
      reason: "20번 핀 더미 처리와 VESA 인증으로 4K 고주사율·지싱크 호환 안정 연결",
      url: "https://cshop.naver.com/kkultemnote/products"
    },
    {
      id: "camel_mss1h",
      name: "카멜마운트 MSS1H 싱글 고중량 모니터 거치대 모니터암",
      reason: "무거운 대형 모니터 시야 높이를 맞추고 좁은 책상 바닥 공간을 넓히는 암",
      url: "https://cshop.naver.com/kkultemnote/products"
    },
    {
      id: "micronix_750w",
      name: "마이크로닉스 Classic II 750W 80PLUS 골드 풀모듈러 ATX 3.1",
      reason: "RTX 4070·5070급 주력 게이밍·작업 PC에 알맞은 750W 정격 풀모듈러",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "belkin_tb4_5in1",
      name: "벨킨 5in1 썬더볼트4 독 USB-C 멀티허브 INC013qc",
      reason: "썬더볼트4 40Gbps 포트 확장 · 맥미니·노트북 고속 주변기기 동시 연결",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "corsair_ddr5_cl36_white",
      name: "커세어 DDR5-6000 CL36 VENGEANCE 화이트 32GB (16GB×2장 세트)",
      reason: "화이트 데스크톱 빌드에 맞춘 6000MT/s 듀얼 채널 표준 메모리",
      url: "https://cshop.naver.com/kkultemnote"
    },
    {
      id: "corsair_ddr5_cl30",
      name: "커세어 DDR5-6000 CL30 VENGEANCE 32GB (16GB×2장 세트)",
      reason: "AM5 고주사율 게임·작업 응답성을 챙긴 저지연 CL30 2장 세트",
      url: "https://cshop.naver.com/kkultemnote"
    }
  ],
  cpuPresets: [
    { label: "보급 6코어 (i3-14100 / R5 5500 ~ 65W)", watts: 65 },
    { label: "중급 6~8코어 (R5 7500F / 7800X3D ~ 110W)", watts: 110 },
    { label: "퍼포먼스 8~12코어 (i5-14600K / 9800X3D ~ 140W)", watts: 140 },
    { label: "고성능 12~16코어 (R9 9900X / Ultra 7 265K ~ 185W)", watts: 185 },
    { label: "플래그십 16코어+ (R9 9950X / Ultra 9 285K ~ 235W)", watts: 235 }
  ],
  gpuPresets: [
    { label: "내장 그래픽 / 외장 GPU 없음 (0W)", watts: 0, pcie5: false },
    { label: "RTX 4060 / RTX 5060 급 (~130W)", watts: 130, pcie5: false },
    { label: "RTX 4060 Ti / 5060 Ti 16GB 급 (~180W)", watts: 180, pcie5: false },
    { label: "RTX 4070 Super / RTX 5070 급 (~250W)", watts: 250, pcie5: true },
    { label: "RTX 4070 Ti Super / RTX 5070 Ti 급 (~285W)", watts: 285, pcie5: true },
    { label: "RTX 5080 / RTX 4080 Super 급 (~360W)", watts: 360, pcie5: true },
    { label: "RTX 4090 / RTX 5090 급 (~520W)", watts: 520, pcie5: true }
  ]
};
