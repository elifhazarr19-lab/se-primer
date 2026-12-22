// Model tüketicisi: model.onnx'i tarayıcıda çalıştırır. Sözleşme: config.json (özellik sırası, eşik).
// Sürüm değiştirme ve geri alma yalnız bu dosyadaki COMMIT satırından yapılır (RELEASE.md §3).

const REPO = 'elifhazarr06/se-primer-takilma';
const COMMIT = 'd09f872956d25de70fb3d8ed0157369fcebd0c67'; // v2.0
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';

// ?model=kapali → modelsiz (v1) davranış · ?model=yerel → repodaki kopya
const secim = new URLSearchParams(location.search).get('model');
export const kaynak = COMMIT && secim !== 'yerel'
  ? `https://huggingface.co/${REPO}/resolve/${COMMIT}/`
  : '../model/';

const betikYukle = (src) => new Promise((tamam, hata) => {
  const betik = document.createElement('script');
  Object.assign(betik, { src, onload: tamam, onerror: () => hata(new Error(`yüklenemedi: ${src}`)) });
  document.head.append(betik);
});

const dosya = async (ad) => {
  const yanit = await fetch(kaynak + ad);
  if (!yanit.ok) throw new Error(`${ad}: HTTP ${yanit.status}`);
  return yanit;
};

async function yukle() {
  const [config, onnx] = await Promise.all([
    dosya('config.json').then((y) => y.json()),
    dosya('model.onnx').then((y) => y.arrayBuffer()),
    betikYukle(`${ORT}ort.min.js`),
  ]);
  ort.env.wasm.wasmPaths = ORT;
  ort.env.wasm.numThreads = 1;
  return { config, oturum: await ort.InferenceSession.create(onnx) };
}

const hazir = secim === 'kapali' ? Promise.reject(new Error('model kapalı')) : yukle();
hazir.catch((e) => console.warn('Model yok, oyun v1 kurallarıyla sürüyor:', e.message));

// Çağrılar sıraya girer: ORT oturumu aynı anda tek çalıştırma kabul eder.
let sira = Promise.resolve();

export function tahminEt(girdi) {
  const is = sira.then(async () => {
    const { config, oturum } = await hazir;
    const x = config.features.map(({ name }) => {
      if (!Number.isFinite(girdi[name])) throw new Error(`eksik özellik: ${name}`);
      return girdi[name];
    });
    const tensor = new ort.Tensor('float32', Float32Array.from(x), [1, x.length]);
    const { probabilities } = await oturum.run({ [config.input.name]: tensor });
    return { p: probabilities.data[1], esik: config.threshold };
  });
  sira = is.catch(() => {});
  return is;
}
