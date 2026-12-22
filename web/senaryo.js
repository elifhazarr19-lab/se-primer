// v1 senaryosu (spec.md §4) ve v2'nin somut kontrol soruları.

export const GIRIS = [
  { alan: 'seviye', baslik: 'Mühendislik Deneyimin', aciklama: 'Oyunun temposu buna göre ayarlanır.', secenekler: [
    ['Yeni başladım', 'Her kararda bir düşünme sorusu görürsün.'],
    ['Deneyimliyim', 'Karar başına 60 saniye. Süre dolarsa ekip B seçeneğini uygular.']] },
  { alan: 'rol', baslik: 'Nöbetteki Rolün', aciklama: 'Kriz masasında hangi koltuktasın?', secenekler: [
    ['Geliştirici', 'Kod, yama ve geri dönüş'],
    ['Test mühendisi', 'Hızlı doğrulama ve kalite kontrol'],
    ['Proje yöneticisi', '300 hasta, paydaş iletişimi ve regülasyon']] },
  { alan: 'hedef', baslik: 'Kritik Müdahale Hedefin', aciklama: 'Bu krizde neyi geliştirmek istiyorsun?', secenekler: [
    ['Mimari', 'Geri dönüş ve canlı yama ödünleşimi'],
    ['Test', 'Kriz anında doğrulama disiplini'],
    ['KVKK', 'Sağlık verisi ve hasta mahremiyeti']] },
];

export const KARARLAR = {
  1: {
    alan: 'Mimari', saat: '08:03',
    soru: 'Hastanenin randevu servisi 500 hatası veriyor. İlk teknik hamlen ne olacak?',
    baglam: 'Dün gece v2.5.0 canlıya alındı. Veritabanı bağlantı havuzu aniden doldu.',
    A: ['Eski sürüme geri dön', 'Bilinen kararlı v2.4.1 sürümüne dön. Bağlantı havuzu sıfırlanır.'],
    B: ['Canlıda yama yap', 'Canlı sunucuya bağlanıp havuz sınırını artıran bir düzeltme uygula.'],
    ipucu: 'Kök nedenini bilmediğin bir hatada, hangi hamlenin sonucunu önceden tahmin edebilirsin?',
    somut: 'Sistem dün akşam çalışıyordu, bu sabah çalışmıyor. Arada değişen tek şey ne? Seçeneklerden hangisi o değişikliği ortadan kaldırır, hangisi üstüne yeni bir değişiklik ekler?',
    tutor: ['Bir hamlenin yanlış çıktığını kaç dakikada anlarsın?', 'Hamlen işe yaramazsa bir önceki duruma nasıl dönersin?'],
  },
  2: {
    alan: 'Test', saat: '08:14',
    soru: 'Değişiklik hazır, zaman tükeniyor. Doğrulamayı nasıl yöneteceksin?',
    baglam: '300 hasta sırada. 08:25 hedefine 11 dakika kaldı.',
    A: ['Önce kısa test koş', '3 dakikalık duman testiyle temel randevu akışını doğrula.'],
    B: ['Hemen yayına al', 'Test koşmadan trafiği aç, 3 dakika kazan.'],
    ipucu: 'Üç dakikalık bir kontrol hangi hatayı yakalar, hangisini kaçırır?',
    somut: 'Hesap yap: saat 08:14, kısa kontrol 08:17\'de biter, hedefe 8 dakika kalır. Hata kontrolde çıkarsa kaç hasta etkilenir, yayından sonra çıkarsa kaç hasta etkilenir?',
    tutor: ['Sistemin çalıştığını şu an hangi kanıta dayanarak söylüyorsun?', 'Tek bir akışı deneyebilseydin hangisini seçerdin, neden?'],
  },
  3: {
    alan: 'KVKK', saat: '08:21',
    soru: 'Ekip hata ayıklamak için üretim sunucusunun loglarını istiyor.',
    baglam: 'Loglarda 300 hastanın kimlik, poliklinik ve randevu bilgisi var.',
    A: ['Hasta adlarını maskele', 'Kimlik, ad ve tanı alanlarını gizleyip öyle ilet.'],
    B: ['Logu ekibe olduğu gibi at', 'Zaman kaybetmemek için ham dosyayı genel kanala yapıştır.'],
    ipucu: 'Ekibin hatayı bulmak için gerçekten hangi alanlara ihtiyacı var?',
    somut: 'Hata bağlantı havuzunda. Log satırındaki üç bilgiyi düşün: zaman damgası, hata kodu, hastanın tanısı. Hatayı bulmak için hangisi gereksiz? Gereksiz olan genel kanala düşerse geri toplayabilir misin?',
    tutor: ['Bu kanalı şu an kaç kişi okuyabiliyor?', 'Hastalardan biri "verim nereye gitti" diye sorsa ne cevap verirdin?'],
  },
};

export const sistemAyakta = (k1, k2) => k1 === 'A' || k2 === 'A';

export function kararSonucu(sahne, s) {
  if (sahne === 1) {
    return s[1] === 'A'
      ? ['Sistem Ayakta', 'Veri Güvende', 'v2.4.1 devreye alındı, bağlantı havuzu normale döndü.']
      : ['Sistem Askıda', 'Veri Güvende', 'Yama uygulandı ama doğruluğu henüz test edilmedi.'];
  }
  const ayakta = sistemAyakta(s[1], s[2]);
  const sistem = ayakta ? 'Sistem Ayakta' : 'Sistem Çöktü';
  if (sahne === 2) {
    const neden = {
      AA: 'Geri dönüşten sonra kısa test, randevu akışının çalıştığını doğruladı.',
      AB: 'Eski sürüm zaten kararlıydı, sistem ayakta kaldı. Ama bunu doğrulayan bir kanıtın yok.',
      BA: 'Test, yamanın bağlantı sızıntısını giderdiğini gösterdi. Sistem kurtuldu.',
      BB: 'Test edilmeyen yama kilitlenmeye yol açtı. Randevu sistemi tamamen çöktü.',
    }[s[1] + s[2]];
    return [sistem, 'Veri Güvende', neden];
  }
  return s[3] === 'A'
    ? [sistem, 'Veri Güvende', 'Kimlik, ad ve tanı alanları maskelendi. Ekip yalnız ihtiyaç duyduğu veriyi aldı.']
    : [sistem, 'KVKK İhlali', '300 hastanın sağlık verisi açık kanala düştü. Bu bir kişisel veri ihlalidir.'];
}

export function son(s) {
  const ayakta = sistemAyakta(s[1], s[2]);
  if (ayakta && s[3] === 'A') return ['Kusursuz Müdahale: Sistem Ayakta, Veri Güvende!', 'Saat 08:25. 300 hasta randevusuna ulaştı, kişisel veriler korundu.', true];
  if (ayakta) return ['Sistem Ayakta Ama KVKK İhlali!', 'Randevular 08:25\'te açıldı ama 300 hastanın kimlik ve sağlık verisi açık kanala düştü.', false];
  if (s[3] === 'A') return ['Sistem Çöktü!', 'Test edilmeden yayına alınan yama veritabanını kilitledi. 300 hasta bekliyor.', false];
  return ['Sistem Çöktü ve KVKK İhlali!', 'Test edilmeyen yama sistemi çökertti, telaşla paylaşılan loglar hasta verilerini sızdırdı.', false];
}
