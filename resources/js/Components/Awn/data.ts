export type ArtworkKey = 'server' | 'printer' | 'system' | 'household';

export interface ProofStat {
  value: string;
  label: string;
}

export interface CatalogProject {
  indexLabel: string;
  titleLines: [string, string];
  channelLabel: string;
  description: string;
  categoryValue: string;
  artworkKey: ArtworkKey;
  imageSrc: string;
  imageAlt: string;
}

export interface ProcessStage {
  badge: string;
  label: string;
  headingLines: [string, string];
  description: string;
  items: [string, string, string];
  captionTop: string;
  captionBottom: string;
  artworkKey: ArtworkKey;
  imageSrc: string;
  imageAlt: string;
}

export type RfqChannel = 'INAPROC' | 'PaDi UMKM' | 'LPSE' | 'Langsung B2B';

export const AWN_COMPANY_NAME = 'PT. Agung Wijaya Nitya (AWN)';
export const AWN_OFFICE_ADDRESS = 'Perum Taman Muding Mekar Blok D No. 19, Badung, Bali';

export const AWN_LOGO_IMAGE = '/images/logo-agung-wijaya-nitya.png';
export const AWN_HERO_IMAGE = '/films/penutup-loop-poster.jpg';
export const AWN_BAND_IMAGE = '/images/hero-bluehour-desk.jpg';

export const PROOF_STATS: ProofStat[] = [
  { value: '3 Kanal', label: 'INAPROC · PADI · LPSE' },
  { value: '2023', label: 'RSUD BALI MANDARA' },
  { value: 'B2B & B2G', label: 'FOKUS PASAR UTAMA' },
  { value: 'Purnajual', label: 'LEGALITAS & GARANSI' },
];

export const PROJECTS: CatalogProject[] = [
  {
    indexLabel: '01 / 04',
    titleLines: ['Server &', 'Komputasi'],
    channelLabel: 'INAPROC · PaDi · LPSE',
    description:
      'Penyediaan infrastruktur server, komputer kerja, dan perangkat komputasi pendukung operasional kantor maupun instansi.',
    categoryValue: 'Server & Komputasi',
    artworkKey: 'server',
    imageSrc: '/images/concept2-hero-bg.jpg',
    imageAlt: 'Rak server dan ruang infrastruktur komputasi berarsitektur kaca',
  },
  {
    indexLabel: '02 / 04',
    titleLines: ['Printer &', 'Perangkat Cetak'],
    channelLabel: 'INAPROC · PaDi · LPSE',
    description:
      'Pengadaan printer operasional dan perangkat cetak perkantoran dengan dukungan pengantaran serta purnajual resmi.',
    categoryValue: 'Printer & Perangkat Cetak',
    artworkKey: 'printer',
    imageSrc: '/images/landing/awn-printer-editorial.jpg',
    imageAlt: 'Perangkat printer multifungsi perkantoran di ruang kerja modern',
  },
  {
    indexLabel: '03 / 04',
    titleLines: ['Implementasi', 'Sistem IT'],
    channelLabel: 'Layanan B2B · B2G',
    description:
      'Implementasi sistem IT umum, integrasi infrastruktur perangkat keras, serta layanan reverse-engineering sistem.',
    categoryValue: 'Implementasi Sistem IT',
    artworkKey: 'system',
    imageSrc: '/films/server-loop-poster.jpg',
    imageAlt: 'Koridor ruang server dan implementasi sistem infrastruktur IT',
  },
  {
    indexLabel: '04 / 04',
    titleLines: ['Perlengkapan', 'Rumah Tangga'],
    channelLabel: 'INAPROC · PaDi · LPSE',
    description:
      'Pengadaan perlengkapan rumah tangga dan fasilitas operasional pendukung kebutuhan instansi pemerintah maupun perusahaan.',
    categoryValue: 'Perlengkapan Rumah Tangga',
    artworkKey: 'household',
    imageSrc: '/images/landing/bidang-03.webp',
    imageAlt: 'Interior ruang fasilitas kantor dan perlengkapan rumah tangga instansi',
  },
];

export const STAGES: ProcessStage[] = [
  {
    badge: '01',
    label: 'Tahap / Pemetaan',
    headingLines: ['Dimulai dari spesifikasi,', 'bukan sekadar daftar.'],
    description:
      'Kami menelaah kebutuhan perangkat maupun sistem sejak awal agar pengadaan tepat guna dan sesuai standar operasional.',
    items: ['Audit kebutuhan', 'Spesifikasi teknis', 'Verifikasi kanal'],
    captionTop: 'RSUD Bali Mandara · 2023',
    captionBottom: 'Tahap Pemetaan',
    artworkKey: 'server',
    imageSrc: '/films/kantor-loop-poster.jpg',
    imageAlt: 'Tim teknis memetakan spesifikasi dan kebutuhan pengadaan di ruang kerja',
  },
  {
    badge: '02',
    label: 'Tahap / Pengadaan',
    headingLines: ['Legalitas dan pajak', 'tertib sejak awal.'],
    description:
      'Proses berjalan melalui INAPROC, PaDi UMKM, maupun LPSE dengan kelengkapan administrasi serta kepatuhan pajak penuh.',
    items: ['INAPROC & PaDi', 'Proses LPSE', 'Dokumentasi pajak'],
    captionTop: 'Kepatuhan B2B / B2G',
    captionBottom: 'Tahap Pengadaan',
    artworkKey: 'printer',
    imageSrc: '/images/landing/alur-02.webp',
    imageAlt: 'Penandatanganan dokumen resmi administrasi dan kepatuhan pengadaan',
  },
  {
    badge: '03',
    label: 'Tahap / Implementasi',
    headingLines: ['Perangkat terpasang,', 'sistem berjalan selaras.'],
    description:
      'Tim teknis menangani pengiriman, instalasi infrastruktur, implementasi sistem IT, hingga kebutuhan reverse-engineering.',
    items: ['Pengiriman perangkat', 'Implementasi IT', 'Reverse-engineering'],
    captionTop: 'Infrastruktur & Sistem',
    captionBottom: 'Tahap Implementasi',
    artworkKey: 'system',
    imageSrc: '/films/pemeliharaan-loop-poster.jpg',
    imageAlt: 'Teknisi menangani instalasi dan konfigurasi perangkat keras komputer',
  },
  {
    badge: '04',
    label: 'Tahap / Purnajual',
    headingLines: ['Selesai berarti', 'terjamin dan terawat.'],
    description:
      'Setiap serah terima disertai dokumentasi resmi dan jaminan purnajual agar operasional instansi maupun bisnis tetap terjaga.',
    items: ['Serah terima resmi', 'Jaminan purnajual', 'Dukungan berkala'],
    captionTop: 'Dukungan Berkelanjutan',
    captionBottom: 'Tahap Purnajual',
    artworkKey: 'household',
    imageSrc: '/films/perusahaan-loop-poster.jpg',
    imageAlt: 'Gedung kantor institusi mitra setelah serah terima dan dukungan purnajual',
  },
];

export const RFQ_CATEGORIES: string[] = [
  'Server & Komputasi',
  'Printer & Perangkat Cetak',
  'Implementasi Sistem IT',
  'Perlengkapan Rumah Tangga',
];

export const RFQ_CHANNELS: RfqChannel[] = [
  'INAPROC',
  'PaDi UMKM',
  'LPSE',
  'Langsung B2B',
];
