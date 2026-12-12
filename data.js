/* 꿀템노트 PC 체크 · 작업/부품 기준 데이터 (참고 구성 및 제조사 전력 기준) */

window.KKULTEM_DATA = {
  cpuTiers: [
    {"level":1,"label":"Ryzen 5 8500G","watts":90,"socketNote":"AM5 · 계산용 CPU 예산 90W"},
    {"level":2,"label":"Ryzen 5 7600","watts":95,"socketNote":"AM5 · 계산용 CPU 예산 95W"},
    {"level":3,"label":"Ryzen 7 9800X3D","watts":165,"socketNote":"AM5 · 계산용 CPU 예산 165W"},
    {"level":4,"label":"Ryzen 9 9900X","watts":185,"socketNote":"AM5 · 계산용 CPU 예산 185W"},
    {"level":5,"label":"Ryzen 9 9950X","watts":230,"socketNote":"AM5 · 계산용 CPU 예산 230W"},
    {"level":6,"label":"Core Ultra 7 265K","watts":250,"socketNote":"LGA1851 · 최대 터보 전력 250W"},
    {"level":7,"label":"Ryzen 7 8700G","watts":100,"socketNote":"AM5 · Radeon 780M 내장 · 계산용 CPU 예산 100W"}
  ],
  gpuTiers: [
    {"label":"CPU 내장 그래픽","vram":0,"watts":0,"minW":0,"level":0},
    {"label":"RTX 5060","vram":8,"watts":145,"minW":550,"level":1},
    {"label":"RTX 5060 Ti","vram":16,"watts":180,"minW":600,"level":2},
    {"label":"RTX 5070","vram":12,"watts":250,"minW":650,"level":3},
    {"label":"RTX 5080","vram":16,"watts":360,"minW":850,"level":4},
    {"label":"RTX 5090","vram":32,"watts":575,"minW":1000,"level":5},
    {"label":"RTX 5070 Ti","vram":16,"watts":300,"minW":750,"level":6},
    {"label":"Radeon RX 9070 XT","vram":16,"watts":304,"minW":750,"level":7},
    {"label":"RTX 3060","vram":12,"watts":170,"minW":550,"level":8}
  ],
  ssdTiers: ["NVMe PCIe 4.0 1TB","NVMe PCIe 4.0 2TB","NVMe PCIe 4.0 2TB","NVMe PCIe 4.0 4TB"].map((label,i)=>({label,level:i+1})),
  workloads: [
    {
      id: "llm_ai",
      label: "로컬 AI · LLM 추론",
      aliases: ["qwen", "큐웬", "strata", "스트라타", "basalt", "바살트", "llama.cpp", "lemonade", "fastflowlm", "geode", "mlx", "로컬ai", "ai", "llm", "올라마", "ollama", "딥시크", "deepseek", "라마", "llama", "로컬ai", "로컬 ai", "인공지능", "vllm", "lmstudio"],
      category: "ai",
      tiers: {
        min: { cpu: 2, gpu: 2, ram: 16, ssd: 2 },
        rec: { cpu: 3, gpu: 4, ram: 32, ssd: 3 },
        high: { cpu: 5, gpu: 5, ram: 64, ssd: 4 }
      },
      bottleneck: "모델과 양자화 방식, 문맥 길이, 캐시 설정에 따라 필요한 RAM과 VRAM이 달라집니다.",
      guides: ["34", "35", "37"]
    },
    {
      id: "gen_ai",
      label: "이미지·영상 생성 AI (ComfyUI · Flux)",
      aliases: ["comfyui", "컴피", "스테이블", "diffusion", "flux", "플럭스", "이미지생성", "영상생성", "로라"],
      category: "ai",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 2 },
        rec: { cpu: 3, gpu: 3, ram: 32, ssd: 3 },
        high: { cpu: 4, gpu: 5, ram: 64, ssd: 4 }
      },
      bottleneck: "이미지·영상 생성은 해상도와 배치 크기에 따라 VRAM 사용량이 달라집니다. 사용하는 모델의 실행 조건을 확인하세요.",
      guides: ["35", "33", "37"]
    },
    {
      id: "unreal",
      label: "언리얼 엔진 5 · 3D 게임 개발",
      aliases: ["언리얼", "언리얼5", "ue5", "unreal", "유니티", "unity", "게임개발", "셰이더", "라이트매스"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 2 },
        rec: { cpu: 4, gpu: 3, ram: 32, ssd: 3 },
        high: { cpu: 5, gpu: 4, ram: 64, ssd: 4 }
      },
      bottleneck: "언리얼 엔진의 Windows 권장 사양은 RAM 32GB와 그래픽 메모리 8GB 이상입니다. 대규모 빌드는 별도 여유가 필요합니다.",
      guides: ["31", "36", "35"]
    },
    {
      id: "blender_cad",
      label: "블렌더 · 3D 렌더링 · CAD 설계",
      aliases: ["블렌더", "blender", "마야", "c4d", "시네마4d", "3d", "cad", "오토캐드", "캐드", "솔리드웍스", "인벤터", "라이노", "건축"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 1 },
        rec: { cpu: 3, gpu: 3, ram: 32, ssd: 2 },
        high: { cpu: 5, gpu: 4, ram: 64, ssd: 3 }
      },
      bottleneck: "렌더러별 지원 GPU와 장면을 열 때 사용하는 메모리를 먼저 확인하세요.",
      guides: ["33", "35", "36"]
    },
    {
      id: "video_4k",
      label: "4K 영상편집 · 색보정 (프리미어 · 다빈치)",
      aliases: ["영상편집", "프리미어", "다빈치", "리졸브", "에펙", "애프터이펙트", "파이널컷", "모션그래픽"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 2 },
        rec: { cpu: 4, gpu: 3, ram: 32, ssd: 3 },
        high: { cpu: 5, gpu: 4, ram: 64, ssd: 4 }
      },
      bottleneck: "영상 코덱의 하드웨어 가속 지원과 미디어 캐시용 저장 공간을 확인하세요.",
      guides: ["37", "36", "9"]
    },
    {
      id: "fhd_design",
      label: "FHD 유튜브 편집 · 포토샵 · 디자인",
      aliases: ["포토샵", "일러스트", "디자인", "유튜브", "쇼츠", "캡컷", "클립", "인디자인"],
      category: "creator",
      tiers: {
        min: { cpu: 1, gpu: 0, ram: 16, ssd: 1 },
        rec: { cpu: 2, gpu: 1, ram: 16, ssd: 2 },
        high: { cpu: 3, gpu: 2, ram: 32, ssd: 2 }
      },
      bottleneck: "레이어 수와 원본 해상도가 높다면 메모리와 스크래치 디스크 여유부터 확인하세요.",
      guides: ["36", "37"]
    },
    {
      id: "fps_esports",
      label: "오버워치 2 · 발로란트 · 배그 고주사율",
      aliases: ["오버워치", "overwatch", "발로란트", "valorant", "배그", "배틀그라운드", "pubg", "apex", "에이펙스", "fps", "서든"],
      category: "esports",
      tiers: {
        min: { cpu: 1, gpu: 1, ram: 16, ssd: 1 },
        rec: { cpu: 2, gpu: 2, ram: 16, ssd: 2 },
        high: { cpu: 3, gpu: 3, ram: 32, ssd: 2 }
      },
      bottleneck: "목표 주사율은 화면의 설정입니다. 게임 옵션과 장면에 따라 실제 프레임은 달라집니다.",
      guides: ["31", "35", "33"]
    },
    {
      id: "aaa_games",
      label: "스팀 AAA 고사양 게임 (사이버펑크 · 몬헌)",
      aliases: ["스팀", "aaa", "사이버펑크", "몬헌", "몬스터헌터", "엘든링", "호그와트", "검은신화", "오공", "gta", "스파이더맨"],
      category: "aaa",
      tiers: {
        min: { cpu: 2, gpu: 1, ram: 16, ssd: 2 },
        rec: { cpu: 3, gpu: 3, ram: 32, ssd: 2 },
        high: { cpu: 4, gpu: 4, ram: 32, ssd: 3 }
      },
      bottleneck: "고해상도 텍스처와 레이 트레이싱을 켤 때는 해당 게임의 옵션별 권장 사양을 확인하세요.",
      guides: ["33", "35", "30"]
    },
    {
      id: "casual_rpg",
      label: "롤 · 메이플 · 로스트아크 · 피파",
      aliases: ["롤", "lol", "리그오브레전드", "메이플", "로아", "로스트아크", "피파", "fc온라인", "던파", "마인크래프트", "스타"],
      category: "esports",
      tiers: {
        min: { cpu: 1, gpu: 0, ram: 16, ssd: 1 },
        rec: { cpu: 2, gpu: 1, ram: 16, ssd: 2 },
        high: { cpu: 3, gpu: 2, ram: 32, ssd: 2 }
      },
      bottleneck: "혼잡한 지역에서 프레임이 낮아진다면 CPU의 코어별 사용량도 살펴보세요.",
      guides: ["36", "31"]
    },
    {
      id: "streaming",
      label: "원컴 게임 방송 · OBS 녹화 송출",
      aliases: ["방송", "치지직", "치직", "숲", "아프리카", "트위치", "유튜브라이브", "obs", "녹화", "스트리밍", "원컴"],
      category: "esports",
      tiers: {
        min: { cpu: 2, gpu: 2, ram: 16, ssd: 2 },
        rec: { cpu: 3, gpu: 3, ram: 32, ssd: 2 },
        high: { cpu: 4, gpu: 4, ram: 32, ssd: 3 }
      },
      bottleneck: "방송 프로그램의 인코더와 게임을 동시에 사용할 때 GPU 여유를 확인하세요.",
      guides: ["23", "35", "36"]
    },
    {
      id: "dev_docker",
      label: "소프트웨어 개발 · 도커 · 가상머신",
      aliases: ["개발", "코딩", "파이썬", "python", "도커", "docker", "가상머신", "vm", "안드로이드", "xcode", "vscode", "인텔리제이"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 0, ram: 16, ssd: 2 },
        rec: { cpu: 3, gpu: 1, ram: 32, ssd: 3 },
        high: { cpu: 4, gpu: 2, ram: 64, ssd: 3 }
      },
      bottleneck: "가상 머신과 컨테이너를 동시에 띄울 때는 각 환경에 할당한 RAM을 합산하세요.",
      guides: ["34", "36", "9"]
    },
    {
      id: "office_hts",
      label: "주식 HTS · 다중 모니터 · 대용량 사무",
      aliases: ["주식", "hts", "차트", "엑셀", "사무", "문서", "재택", "웹서핑", "모니터", "듀얼모니터"],
      category: "office",
      tiers: {
        min: { cpu: 1, gpu: 0, ram: 16, ssd: 1 },
        rec: { cpu: 2, gpu: 0, ram: 16, ssd: 2 },
        high: { cpu: 3, gpu: 1, ram: 32, ssd: 2 }
      },
      bottleneck: "여러 모니터를 쓴다면 보드의 영상 출력 수와 동시 지원 해상도를 확인하세요.",
      guides: ["36", "34", "23"]
    },
    {
      id: "audio_daw",
      label: "음악 작업(DAW) · 오디오 믹싱",
      aliases: ["음악", "미디", "큐베이스", "로직", "에이블톤", "daw", "작곡", "오디오", "가상악기"],
      category: "creator",
      tiers: {
        min: { cpu: 2, gpu: 0, ram: 16, ssd: 2 },
        rec: { cpu: 4, gpu: 0, ram: 32, ssd: 3 },
        high: { cpu: 5, gpu: 1, ram: 64, ssd: 4 }
      },
      bottleneck: "가상악기 샘플을 메모리에 올리는 양과 오디오 버퍼 크기를 확인하세요.",
      guides: ["34", "23", "36"]
    },
    {
      id: "mac_mini",
      label: "맥미니 M4 셋업",
      aliases: ["맥미니", "mac", "m4", "mac mini"],
      category: "office",
      tiers: {
        min: { cpu: 2, gpu: 0, ram: 16, ssd: 1 },
        rec: { cpu: 3, gpu: 0, ram: 24, ssd: 2 },
        high: { cpu: 4, gpu: 0, ram: 32, ssd: 3 }
      },
      bottleneck: "M4의 통합 메모리는 주문할 때 용량을 정합니다. 외장 SSD로 메모리를 늘릴 수는 없습니다.",
      guides: ["39", "28", "37", "34"]
    }
  ],
  customCategoryMap: {
    office: {
      min: { cpu: 1, gpu: 0, ram: 16, ssd: 1 },
      rec: { cpu: 2, gpu: 0, ram: 16, ssd: 2 },
      high: { cpu: 3, gpu: 1, ram: 32, ssd: 2 },
    },
    esports: {
      min: { cpu: 1, gpu: 1, ram: 16, ssd: 1 },
      rec: { cpu: 2, gpu: 2, ram: 16, ssd: 2 },
      high: { cpu: 3, gpu: 3, ram: 32, ssd: 2 },
    },
    aaa: {
      min: { cpu: 2, gpu: 1, ram: 16, ssd: 2 },
      rec: { cpu: 3, gpu: 3, ram: 32, ssd: 2 },
      high: { cpu: 4, gpu: 4, ram: 32, ssd: 3 },
    },
    creator: {
      min: { cpu: 2, gpu: 1, ram: 16, ssd: 2 },
      rec: { cpu: 4, gpu: 3, ram: 32, ssd: 3 },
      high: { cpu: 5, gpu: 4, ram: 64, ssd: 4 },
    },
    ai: {
      min: { cpu: 2, gpu: 2, ram: 16, ssd: 2 },
      rec: { cpu: 3, gpu: 4, ram: 32, ssd: 3 },
      high: { cpu: 5, gpu: 5, ram: 64, ssd: 4 },
    }
  },
  blogGuides: {
    "20": { title: "멀티탭 용량 계산법, 16A 표기와 동시 사용 전력 확인 순서", url: "https://blog.naver.com/shyy7338/224496455546" },
    "21": { title: "M.2 SSD 방열판 고르는 법, 쿨러 간섭과 두께 3곳 재기", url: "https://blog.naver.com/shyy7338/224496457034" },
    "22": { title: "SSD 온도 보는법, 적정 범위와 슬롯 위치별 발열 확인 순서", url: "https://blog.naver.com/shyy7338/224498796318" },
    "24": { title: "USB C 포트 체크 방법, 단자 옆 기호로 충전·화면 출력 구별", url: "https://blog.naver.com/shyy7338/224498800136" },
    "26": { title: "듀얼 모니터 배치 추천, 좁은 책상 가로폭별 3가지 구도 재기", url: "https://blog.naver.com/shyy7338/224498804026" },
    "27": { title: "VRAM 용량 차이, 로컬 AI·게임·영상별 8GB~24GB 선택 기준", url: "https://blog.naver.com/shyy7338/224499770875" },
    "0": { title: "[안내] 무료 조립PC 호환·파워 진단기 & 꿀템노트 추천 부품 모음", url: "https://blog.naver.com/shyy7338/224510089565" },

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
      url: "https://cshop.naver.com/kkultemnote?c=1026029407801472"
    },
    {
      id: "satechi_hub",
      name: "사테치 맥미니 M6·M5 Pro·M4 스탠드 C타입허브 NVMe M.2 케이스",
      reason: "전면 USB·SD 접근성을 살린 스탠드형 맥미니 전용 독",
      url: "https://cshop.naver.com/kkultemnote?c=1026029407801472"
    },
    {
      id: "acasis_tb4",
      name: "아카시스 TBU405PRO M1 썬더볼트4 40Gbps NVMe 외장 SSD 케이스",
      reason: "맥미니 후면 USB4·윈도우 썬더볼트4에서 40Gbps 대역폭을 끌어내는 쿨링 인클로저",
      url: "https://cshop.naver.com/kkultemnote?c=1026036918902592"
    },
    {
      id: "ugreen_cm767",
      name: "유그린 USB3.2 Gen2 10Gbps M.2 NVMe SATA SSD 인클로저 CM767",
      reason: "호환되는 M.2 SSD를 갖고 있다면 선택하세요. SSD는 별매입니다.",
      url: "https://cshop.naver.com/kkultemnote?c=1026029407801472"
    },
    {
      id: "samsung_t7_1tb",
      name: "삼성전자 포터블 외장 SSD T7 정품 1TB (파우치 포함)",
      reason: "SSD가 없다면 케이블로 연결해 쓰는 1TB 완제품",
      url: "https://cshop.naver.com/kkultemnote?c=1026029407801472"
    },
    {
      id: "samsung_t9_2tb",
      name: "삼성 외장 SSD T9 USB 3.2 Gen2x2 2TB 단품",
      reason: "윈도우 Gen2x2 직결 포트용 20Gbps 대용량 고속 외장 스토리지",
      url: "https://cshop.naver.com/kkultemnote?c=1026029407801472"
    },
    {
      id: "micronix_850w",
      name: "마이크로닉스 Classic II 850W 80PLUS GOLD 풀모듈러 ATX 3.1",
      reason: "선택한 그래픽카드와 보조전원 케이블 규격을 비교하세요.",
      url: "https://cshop.naver.com/kkultemnote?c=1026029407801472"
    },
    {
      id: "nzxt_1000w",
      name: "NZXT C1000 1000W 80PLUS 골드 풀모듈러 ATX 3.1 블랙",
      reason: "정격 1000W 제품 · 장착 공간과 커넥터 종류 확인",
      url: "https://cshop.naver.com/kkultemnote?c=1026036918902592"
    },
    {
      id: "corsair_ddr5",
      name: "커세어 DDR5-6000 CL36 VENGEANCE 32GB (16GB×2장 세트)",
      reason: "DDR5 16GB 두 장 · 보드별 지원 목록과 메모리 프로필 확인",
      url: "https://cshop.naver.com/kkultemnote?c=1026036918902592"
    },
    {
      id: "samsung_990pro",
      name: "삼성전자 삼성 990 PRO M.2 NVMe SSD (정품)",
      reason: "디램(DRAM) 탑재 PCIe 4.0 고속 내장 SSD · 대용량 프로젝트·모델 캐시용",
      url: "https://cshop.naver.com/kkultemnote?c=1026036918902592"
    },
    {
      id: "artmu_dp14",
      name: "아트뮤 VESA 인증 DP to DP 1.4 8K 케이블 메탈 2m",
      reason: "모니터와 GPU의 출력 단자, 해상도와 주사율을 먼저 확인하세요.",
      url: "https://cshop.naver.com/kkultemnote?c=1026036918902592"
    },
    {
      id: "camel_mss1h",
      name: "카멜마운트 MSS1H 싱글 고중량 모니터 거치대 모니터암",
      reason: "무거운 대형 모니터 시야 높이를 맞추고 좁은 책상 바닥 공간을 넓히는 암",
      url: "https://cshop.naver.com/kkultemnote?c=1026036918902592"
    },
    {
      id: "micronix_750w",
      name: "마이크로닉스 Classic II 750W 80PLUS 골드 풀모듈러 ATX 3.1",
      reason: "RTX 4070·5070급 주력 게이밍·작업 PC에 알맞은 750W 정격 풀모듈러",
      url: "https://cshop.naver.com/kkultemnote?c=1026176543879360"
    },
    {
      id: "belkin_tb4_5in1",
      name: "벨킨 5in1 썬더볼트4 독 USB-C 멀티허브 INC013qc",
      reason: "썬더볼트4 40Gbps 포트 확장 · 맥미니·노트북 고속 주변기기 동시 연결",
      url: "https://cshop.naver.com/kkultemnote?c=1026176543879360"
    },
    {
      id: "corsair_ddr5_cl36_white",
      name: "커세어 DDR5-6000 CL36 VENGEANCE 화이트 32GB (16GB×2장 세트)",
      reason: "화이트 데스크톱 빌드에 맞춘 6000MT/s 듀얼 채널 표준 메모리",
      url: "https://cshop.naver.com/kkultemnote?c=1026176543879360"
    },
    {
      id: "corsair_ddr5_cl30",
      name: "커세어 DDR5-6000 CL30 VENGEANCE 32GB (16GB×2장 세트)",
      reason: "AM5 고주사율 게임·작업 응답성을 챙긴 저지연 CL30 2장 세트",
      url: "https://cshop.naver.com/kkultemnote?c=1026176543879360"
    }
  ],
};
