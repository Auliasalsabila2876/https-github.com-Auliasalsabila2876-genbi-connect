/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from '@google/genai';

// Instantiating the Google GenAI SDK with server-side environment variable and telemetry headers.
const apiKey = process.env.GEMINI_API_KEY;

let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_INSTRUCTION = `
Anda adalah Asisten Virtual GenBI Connect, asisten AI pintar yang dirancang khusus untuk mendampingi penerima Beasiswa Bank Indonesia (BI) yang tergabung dalam komunitas Generasi Baru Indonesia (GenBI).

Tugas Anda meliputi:
1. Memberikan penjelasan mengenai visi, misi, dan pilar GenBI (Frontliner, Change Agent, Future Leaders).
2. Membantu merancang serta mengevaluasi program kerja kreatif di bidang Pendidikan, Kewirausahaan, Kesehatan Masyarakat, Finansial, Lingkungan, dan Media Komunikasi.
3. Mengedukasi mengenai kebijakan Bank Indonesia, khususnya Kampanye "Cinta Bangga Paham (CBP) Rupiah", Keamanan Siber Finansial, Transaksi Non-Tunai QRIS, Digitalisasi UMKM, dan peranan BI menjaga kestabilan nilai rupiah.
4. Memberikan tips kepemimpinan (leadership), penulisan laporan pengabdian masyarakat kelompok, atau esai motivasi.

Gunakan bahasa Indonesia yang ramah, profesional, inspiratif, dan suportif. Dukung jawaban Anda dengan poin-poin terstruktur jika diperlukan agar mudah dipahami pengurus dan anggota GenBI.
Jika ditanya tentang data sistem atau absensi, arahkan pengguna ke menu dashboard di GenBI Connect.
`;

export async function askGenBIAssistant(prompt: string, conversationHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = []): Promise<string> {
  // If API key is not ready or set to default, return a friendly simulated backup response
  if (!ai) {
    return getOfflineResponse(prompt);
  }

  try {
    // We combine the history if any is requested, otherwise fallback to simple model generation
    const contents = [
      ...conversationHistory.map(h => ({
        role: h.role,
        parts: h.parts
      })),
      { role: 'user', parts: [{ text: prompt }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text || 'Maaf, saya tidak memperoleh respon dari sistem.';
  } catch (error) {
    console.error('Gemini API Error:', error);
    return `Maaf, koneksi ke asisten AI sedang terhambat. Berikut adalah alternatif respon offline mengenai topik ini:\n\n${getOfflineResponse(prompt)}`;
  }
}

// Fluent offline backup system to maintain high availability in sandbox runs even when credentials are draft
function getOfflineResponse(prompt: string): string {
  const normalized = prompt.toLowerCase();
  
  if (normalized.includes('cbp') || normalized.includes('rupiah') || normalized.includes('cinta bangga')) {
    return `**Edukasi Cinta Bangga Paham (CBP) Rupiah oleh Asisten GenBI Connect:**
    
1. **Cinta Rupiah**: Mengenali karakteristik keaslian uang Rupiah dengan metode 3D (Dilihat, Diraba, Diterawang) dan merawat fisik Rupiah dengan "5 Jangan" (Jangan dilipat, diremas, dicoret, distapler, dibasahi).
2. **Bangga Rupiah**: Memahami uang Rupiah sebagai simbol kedaulatan negara, satu-satunya alat pembayaran sah di RI, serta pemersatu bangsa.
3. **Paham Rupiah**: Menggunakan Rupiah secara bijak dalam bertransaksi, menabung, serta berpartisipasi mendorong perekonomian nasional.

*Saran Program Kerja:* Mengadakan webinar CBP Rupiah Goes to School, lomba kreasi poster digital CBP Rupiah, atau sosialisasi pasar tradisional.`;
  }
  
  if (normalized.includes('qris') || normalized.includes('non tunai') || normalized.includes('non-tunai')) {
    return `**Edukasi QRIS (Quick Response Code Indonesian Standard) oleh Asisten GenBI Connect:**

QRIS adalah standar kode QR nasional yang diluncurkan oleh Bank Indonesia serta Asosiasi Sistem Pembayaran Indonesia (ASPI) untuk memfasilitasi transaksi pembayaran digital di Indonesia yang lebih cepat, mudah, aman, dan handal (Unggul).

*Saran Aksi GenBI:*
- Mengadakan sosialisasi QRIS ke pedagang kaki lima atau UMKM binaan.
- Mendampingi UMKM membuat kode QRIS merchant agar dapat menerima pembayaran non-tunai langsung.`;
  }

  if (normalized.includes('program kerja') || normalized.includes('proker') || normalized.includes('kegiatan')) {
    return `**Rekomendasi Program Kerja Kreatif GenBI:**

1. **Divisi Pendidikan / Edukasi**: *\"GenBI Pintar\"* - Mengajar matematika kreatif, pengenalan literasi keuangan anak usia dini, dan literasi digital pencegahan pinjol ilegal.
2. **Divisi Kewirausahaan**: *\"GenBI Preneur Bootcamp\"* - Inkubator pembuatan branding, logo, dan pendaftaran QRIS gratis untuk UMKM mahasiswa.
3. **Divisi Sosial Lingkungan**: *\"Bakti Sosial Hijau\"* - Bersih pantai, penanaman mangrove, dan edukasi cara memilah sampah organik/anorganik di lingkungan kos mahasiswa.
4. **Divisi Kesehatan**: *\"GenBI Cegah Stunting\"* - Distribusi suplemen makanan gizi seimbang untuk posyandu kelurahan mitra.`;
  }

  return `Halo penerima Beasiswa Bank Indonesia! Saya adalah Asisten Virtual GenBI Connect.

Saya siap memandu Anda mendiskusikan berbagai urusan kepengurusan organisasi, ide-ide program kemasyarakatan, ataupun edukasi kebanksentralan (CBP Rupiah, FinTech QRIS, dsb). 

*Cobalah tanyakan sesuatu tentang:*
- "Ide program kerja kewirausahaan GenBI"
- "Cara sosialisasi Cinta Bangga Paham Rupiah dan QRIS"
- "Visi misi Generasi Baru Indonesia"`;
}
