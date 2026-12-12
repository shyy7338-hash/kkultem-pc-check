// 선택 항목은 모델별 출발점이다. 지원 여부와 실제 성능은 엔진 빌드와 파일에 따라 다르다.
window.LocalModels = (() => {
  const el = id=>document.getElementById(id)
  const github='https://github.com/'
  const docs={
    strata:github+'Niko1221/Strata', basalt:github+'jesdga95/basalt',
    geode:github+'sergqwer/strata-nvfp4', llama:github+'ggml-org/llama.cpp/wiki/Feature-matrix',
    flm:github+'ROCm/FastFlowLM', lemonade:'https://lemonade-server.ai/docs/guide/faq/',
    mlx:github+'ml-explore/mlx-lm', ollama:'https://docs.ollama.com/gpu',
    vllm:'https://docs.vllm.ai/en/latest/getting_started/installation/gpu/',
    ik:github+'ikawrakow/ik_llama.cpp', kt:github+'kvcache-ai/ktransformers',
    sg:github+'sgl-project/sglang', qwen:'https://huggingface.co/Qwen/Qwen4-35B-A3B',
    next:'https://huggingface.co/Qwen/Qwen3.8-Flash-Next',
    amp:github+'Artiik373/amperite',q3060:github+'ildargiv/basalt-3060-12gb',
    trt:github+'NVIDIA/TensorRT-Edge-LLM',studio:'https://lmstudio.ai/docs/app',
    gaia:github+'amd/gaia',apu:'https://www.amd.com/en/products/processors/desktops/ryzen/8000-series/amd-ryzen-7-8700g.html',
    amd:'https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-395.html'
  }
  const platforms={
    rtx:['라이젠 + GeForce RTX 50','compact','basalt','geode','balanced','cuda','ollama','kt','vllm','sg','studio','trt'],
    lab:['Core Ultra + RTX 5070 Ti','tested','compact','basalt','geode','balanced','cuda','ollama','vllm','studio','trt'],
    amp:['라이젠 + RTX 3060 12GB','q3060','amperite','cuda','ollama','studio'],
    apu:['Ryzen 7 8700G · 780M','vkAPU','cpu','studio'],
    amd:['라이젠 + Radeon RX 9070 XT','vulkan','hip','ollama','vllm','studio'],
    halo:['Ryzen AI Max+ 395 · 8060S','lemon','flm','hybrid','vulkan','vllm','gaia','studio'],
    cpu:['라이젠 CPU 중심','cpu','ik','ollamacpu'],
    mac:['Mac mini M4','mlx','metal','macstrata','studio']
  }
  // 이름, 시작 RAM, 최소 예시 GPU 인덱스, 설명, 출처, 파일 크기(GB, 십진)
  const options={
    q3060:['Basalt 3060 · Qwen4 파생판',32,8,'개발자가 RTX 3060 12GB와 RAM 32GB, Windows에서 Qwen4-35B-A3B Q4_K_M을 시험한 별도 프로젝트입니다. 아래 라이젠 구성은 비교 예시입니다.',['q3060','qwen']],
    amperite:['Amperite · Ampere 파생판',64,8,'Basalt의 Ampere sm_86용 실험판입니다. 3060과 3090의 VRAM 차이가 크므로 지원 모델·빌드와 가중치 형식을 먼저 확인하세요.',['amp']],
    vkAPU:['llama.cpp · Radeon 780M',32,0,'라이젠 8700G의 내장 GPU는 시스템 RAM을 공유합니다. 소형 GGUF를 Vulkan으로 실행해 CPU 모드와 속도를 비교하세요. XDNA 2 전용 엔진과는 지원 범위가 다릅니다.',['apu','llama']],
    trt:['TensorRT Edge-LLM',64,6,'NVIDIA 최적화 경로입니다. Windows x64용 TensorRT RTX 빌드와 지원 모델을 확인하세요. 일반 GGUF 파일을 그대로 읽는 경로와는 준비 절차가 다릅니다.',['trt']],
    gaia:['GAIA · AMD 에이전트',128,0,'AMD의 로컬 에이전트 도구입니다. 실제 추론을 맡는 런타임과 지원 모델을 확인하고, 도구 호출과 문맥에 필요한 여유를 두세요.',['gaia','amd']],
    studio:['LM Studio · 모델 실행 앱',32,2,'모델을 관리하고 실행하는 앱입니다. GGUF는 llama.cpp, Apple Silicon의 MLX 모델은 MLX 런타임을 선택하세요. 가속 지원은 빌드별로 확인하세요.',['studio']],
    tested:['Strata · Qwen3.8 실측',64,6,'Flash-Next IQ3_XXS로 시험했습니다. RAM 64GB에서 일부 가중치는 SSD에서도 읽었습니다.',['strata','next'],70.6],
    compact:['Strata · Qwen4 Compact',32,3,'Qwen4-35B-A3B Compact 11.49GB. Strata가 제시한 대상은 VRAM 12GiB입니다. MoE 가중치를 RAM과 GPU로 나눌 수 있습니다.',['strata','qwen'],11.49],
    balanced:['Strata · Qwen4 Balanced',64,6,'22.64GB 팩의 개발자 기준은 24GiB 카드입니다. 16GB 카드에서는 일부를 시스템 RAM에 두는 구성을 가정합니다.',['strata','qwen'],22.64],
    basalt:['Basalt · Blackwell MoE',64,6,'Windows x64·Linux에서 NVIDIA Blackwell GPU를 사용하는 방식입니다. Qwen4 등 지원 모델과 전용 형식을 확인하세요. VRAM에 안 들어간 전문가 가중치는 RAM에 둡니다.',['basalt','qwen']],
    geode:['Geode · Strata 파생판',32,1,'Windows용 Strata NVFP4 파생판입니다. 개발자가 안내한 Qwen4 Geode q4i 예시는 VRAM 8GB와 RAM 32GB입니다. 다른 모델에는 같은 조건을 적용할 수 없습니다.',['geode']],
    cuda:['llama.cpp · CUDA',32,2,'NVIDIA에서 GGUF 모델의 GPU 적재 레이어 수를 조절합니다. 전부 올리려면 모델과 캐시, 작업 버퍼가 함께 들어가야 합니다.',['llama']],
    ollama:['Ollama · GPU',32,2,'모델 설치와 실행을 관리합니다. NVIDIA 드라이버나 AMD ROCm 지원 목록을 확인하고 ollama ps로 실제 CPU·GPU 분배를 확인하세요.',['ollama']],
    kt:['KTransformers · CPU + GPU',96,6,'대형 MoE 모델을 분산하는 고급 구성입니다. Linux 환경에서 지원 아키텍처, 양자화 파일과 CPU 명령어 조건을 먼저 확인하세요.',['kt']],
    vllm:['vLLM · Linux 서버',64,6,'여러 요청을 일괄 처리하는 Linux 서버용 예시입니다. NVIDIA는 CUDA, AMD는 지원되는 ROCm 빌드를 확인하세요. 동시 사용 수에 맞춰 캐시를 계산하세요.',['vllm']],
    sg:['SGLang · 서버 추론',64,6,'여러 사용자의 모델 요청을 처리하는 환경입니다. Linux와 CUDA 버전, 모델 지원 목록을 확인하고 긴 문맥에 필요한 캐시를 추가하세요.',['sg']],
    vulkan:['llama.cpp · Vulkan',32,7,'Windows·Linux에서 Vulkan 지원 드라이버와 빌드로 GGUF를 실행합니다. GPU 적재 레이어 수를 낮춰 남는 가중치를 CPU가 처리할 수 있습니다.',['llama']],
    hip:['llama.cpp · ROCm/HIP',32,7,'라데온용 가속 경로입니다. 운영체제, 그래픽카드와 ROCm 버전에 맞는 HIP 빌드를 선택하세요.',['llama','ollama']],
    lemon:['Lemonade · 내장 GPU',64,0,'Radeon 8060S의 공유 메모리로 GGUF를 실행하는 예시입니다. Lemonade에서 llama.cpp Vulkan 경로와 드라이버를 확인하세요.',['lemonade','llama']],
    flm:['FastFlowLM · XDNA 2 NPU',64,0,'Ryzen AI의 XDNA 2 NPU로 지원 모델을 구동합니다. Windows의 NPU 드라이버와 FLM 모델 목록을 확인하세요. 일반 데스크톱 라이젠에 자동 적용되지 않습니다.',['flm']],
    hybrid:['Lemonade · ONNX 하이브리드',64,0,'지원되는 Ryzen AI 환경에서 NPU와 내장 GPU를 함께 사용합니다. Windows용 Ryzen AI 소프트웨어와 하이브리드 지원 ONNX 모델이 필요합니다.',['lemonade']],
    cpu:['llama.cpp · CPU',32,0,'일반 라이젠에서 외장 GPU 없이 GGUF를 실행하는 예시입니다. CPU 코어 수 외에 메모리 대역폭과 양자화 형식도 속도에 영향을 줍니다.',['llama']],
    ik:['ik_llama.cpp · CPU',64,0,'CPU 추론을 실험할 수 있는 llama.cpp 파생판입니다. 선택한 양자화 형식과 CPU용 빌드 지원을 먼저 확인하세요.',['ik']],
    ollamacpu:['Ollama · CPU',32,0,'작은 양자화 모델부터 시작하세요. CPU 모드의 가중치와 캐시가 시스템 메모리를 사용합니다.',['ollama']],
    mlx:['MLX LM · Apple Silicon',24,0,'Apple Silicon에서 MLX 모델로 실행합니다. 운영체제와 다른 앱이 쓰는 메모리를 뺀 뒤 남은 통합 메모리를 확인하세요.',['mlx']],
    metal:['llama.cpp · Metal',24,0,'macOS에서 Metal을 사용해 GGUF를 실행하는 방식입니다. CPU와 GPU가 통합 메모리를 공유합니다.',['llama']],
    macstrata:['Strata · Mac Compact',24,0,'Mac용 Strata와 Qwen4 Compact 조합입니다. 11.49GB 팩 외에 문맥 캐시와 운영체제 여유분을 확인하세요.',['strata','qwen'],11.49]
  }
  const p=el('aiPlatform'),e=el('aiEngine')
  let rec
  function engines(){
    e.replaceChildren(...platforms[p.value].slice(1).map(key=>new Option(options[key][0],key)))
  }
  function pick(platform,engine){
    if(!Object.hasOwn(platforms,platform))return
    p.value=platform;engines()
    if(platforms[platform].slice(1).includes(engine))e.value=engine
  }
  function setup(change){
    p.replaceChildren(...Object.keys(platforms).map(key=>new Option(platforms[key][0],key)))
    pick('lab','tested')
    p.onchange=()=>{engines();change()}
    e.onchange=change
    for(let id of ['aiFile','aiCache','aiBusy','aiFree','aiVram'])el(id).oninput=math
  }
  function select(tier){
    const platform=p.value, engine=e.value
    const [label,base,g,desc,links,file]=options[engine]
    const mini=platform==='halo'||platform==='mac'
    let ram=base, gpu=g, cpu=3
    if(platform==='rtx'){
      cpu=tier==='high'?5:3
      if(tier==='high')gpu=5
      else if(tier==='rec'&&[1,3].includes(g))gpu=6
    }
    if(platform==='lab'){gpu=6;cpu=6}
    if(platform==='amp'){gpu=8;cpu=2}
    if(platform==='apu'){cpu=7;gpu=0}
    if(platform==='amd')gpu=7
    if(mini)gpu=0
    if(platform==='cpu')cpu=tier==='min'?2:tier==='high'?5:4
    if(platform==='mac')ram={min:16,rec:24,high:32}[tier]
    else if(platform==='halo')ram=128
    else if(tier==='high')ram=Math.max(96,base)
    return {engine,label,platform,mini,tier,cpu,gpu,ram,ssd:tier==='high'?4:2,desc,links,file,base}
  }
  function show(ai,ram,gpu){
    el('aiLab').hidden=!ai
    if(!ai){rec=null;return}
    if(rec?.engine!==ai.engine)el('aiFile').value=ai.file||''
    if(rec?.vram!==gpu.vram)el('aiVram').value=''
    el('vramField').hidden=!gpu.vram
    el('aiVram').placeholder=gpu.vram+"GiB · 이 계산에만 적용"
    rec={...ai,ram,vram:gpu.vram}
    const group=el('aiDetails')
    const title=ai.mini?'통합 메모리 '+ram+'GB':'RAM '+ram+'GB · '+gpu.label+(gpu.vram?' '+gpu.vram+'GB':'')
    el('aiIntro').textContent=title+' · '+ai.desc+(ai.engine==='tested'&&ram!==64?' 측정 기록은 64GB 기준이며 증설 효과는 미측정입니다.':'')
    const extra=ai.engine==='tested'?
      '이전 단일 PC 측정 · Core Ultra 7 265K, RTX 5070 Ti 16GB, 32GB 두 장, NVMe SSD. Strata로 Qwen3.8-Flash-Next IQ3_XXS를 실행한 서버 측 생성 속도입니다. 입력 956토큰에서 49.6 tok/s, 61,987에서 62.9, 126,013에서 63.5였습니다. 261,576토큰 시험은 정답 검사 실패로 제외했습니다. 별도 실행 로그에서는 전문가 가중치 약 29.8GiB가 RAM에 상주하고 약 10GiB를 파일에서 읽었습니다. 96GB는 증설 검토안입니다. 이 수치로 다른 환경의 속도나 정답률을 예측할 수 없습니다.':
      '표시한 시스템 용량은 구매 비교용 예시입니다. 하드웨어·운영체제·모델 포맷에 맞는 엔진 버전을 먼저 확인하세요. 아래 링크에서 지원 범위를 확인할 수 있습니다.'
    const t=document.createElement('p');t.textContent=extra;group.replaceChildren(t)
    for(const id of ai.links){
      const a=document.createElement('a');a.href=docs[id];a.target='_blank';a.rel='noopener'
      a.textContent=docs[id].includes('github.com')?docs[id].split('/').slice(4,5)[0]:({studio:'LM Studio',apu:'Ryzen 7 8700G',next:'Qwen3.8',qwen:'Qwen4',amd:'Ryzen AI Max+'}[id]||id.toUpperCase())
      group.append(a,'  ')
    }
    const share=new URL(location.pathname,location.href)
    share.search=new URLSearchParams({platform:ai.platform,engine:ai.engine,tier:ai.tier})
    el('shareAI').href=share.href
    el('engineOptions').replaceChildren()
    for(const key of platforms[ai.platform].slice(1)){
      const [name,,,description]=options[key]
      const row=document.createElement('div'),button=document.createElement('button')
      button.type='button';button.textContent=name
      button.setAttribute('aria-pressed',String(key===ai.engine))
      button.onclick=()=>{e.value=key;e.onchange();el('aiList').open=false;e.focus()}
      const sub=document.createElement('p')
      sub.textContent=description
      row.append(button,sub)
      el('engineOptions').append(row)
    }
    math()
  }
  function math(){
    if(!rec)return
    const fields=['aiFile','aiCache','aiBusy','aiFree'].map(el)
    const [file,cache,busy,free]=fields.map(x=>x.valueAsNumber)
    const output=el('aiMath')
    if(fields.some(x=>!x.validity.valid)||![file,cache,busy].every(Number.isFinite)){
      output.textContent='실제 파일 크기와 예상 사용량을 입력하면 여유 용량을 계산합니다.';return
    }
    const need=file*1e9/2**30+cache
    const unit=n=>n.toFixed(1)+'GiB'
    const total='파일을 그대로 적재한다고 가정하면 모델과 캐시·실행 공간에 약 '+unit(need)+'가 필요합니다. '
    const other=el('aiVram')
    if(rec.vram&&!other.validity.valid){output.textContent='VRAM을 1~512GiB로 입력하세요.';return}
    const available=rec.vram?(other.valueAsNumber||rec.vram):rec.ram
    const room=Math.max(0,available-busy)
    const gap=Math.max(0,need-room)
    const pool=rec.vram?'VRAM':rec.mini?'통합 메모리':'시스템 RAM'
    const cap=rec.vram||!Number.isFinite(free)?room:Math.min(room,free)
    let explain=pool+' 총 '+unit(available)+' 중 가용 예산 '+unit(cap)+' 기준 '+(need>cap?unit(need-cap)+' 초과':unit(cap-need)+' 여유')+'입니다. '
    if(rec.vram&&busy>available)explain+='다른 앱 사용량이 전체 VRAM을 넘습니다. 입력값을 확인하세요. '
    if(gap>0&&rec.vram){
      explain+='분할을 지원하면 초과분 외에 호스트 버퍼 공간도 필요합니다. '
      if(Number.isFinite(free))explain+=free<gap?'가용 RAM도 초과분보다 작습니다. ':'가용 RAM에서 초과분을 뺀 값은 '+unit(free-gap)+'입니다. '
    }
    output.textContent=total+explain+'단순 용량 비교입니다. 실행 가능 여부와 실제 배치는 캐시 형식, 압축 해제, 엔진별 메모리 정책에 달려 있습니다.'
  }
  return {setup,pick,select,show}
})()
