/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { Award, Printer, Shield, Eye, Download } from 'lucide-react';
import { User } from '../types';
// @ts-ignore
import genbiLogo from '../assets/images/genbi_logo_jatim_1780389806185.png';

interface CertificateGeneratorProps {
  user: User | null;
}

export default function CertificateGenerator({ user }: CertificateGeneratorProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  if (!user) return null;

  // Function to launch standard browser layout printing
  const handlePrint = () => {
    const originalContent = document.body.innerHTML;
    const printContent = printAreaRef.current?.innerHTML || '';
    
    // Create direct sandboxed window print simulation
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Sertifikat GenBI - ${user.name}</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              @media print {
                body { margin: 0; padding: 20px; background: white; color: black; -webkit-print-color-adjust: exact; }
                .no-print { display: none; }
              }
              body { font-family: 'Inter', sans-serif; }
            </style>
          </head>
          <body class="bg-white">
            <div class="p-4 flex items-center justify-center min-h-screen">
              ${printContent}
            </div>
            <script>
              window.onload = function() { window.print(); window.close(); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Upper action control card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center">
            <Award className="w-5 h-5 text-amber-500 mr-2 shrink-0" />
            E-Sertifikat Digital Beasiswa Bank Indonesia
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Unduh atau cetak piagam penghargaan keaktifan bersertifikasi digital langsung dengan total poin Anda.
          </p>
        </div>
        <div className="flex space-x-2 shrink-0">
          <button
            id="btn-print-cert"
            onClick={handlePrint}
            className="px-4 py-2 bg-amber-500 text-slate-950 hover:bg-amber-400 transition-all text-xs font-bold rounded-lg flex items-center space-x-2 shadow-lg shadow-amber-500/10 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </div>

      {/* Frame Visual Area */}
      <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-800">
        <div 
          ref={printAreaRef}
          className="min-w-[800px] max-w-[850px] mx-auto bg-slate-950 border-8 border-double border-amber-500/40 rounded-2xl p-12 relative text-center"
        >
          
          {/* Authentic classic watermarking decor */}
          <div className="absolute inset-4 border border-amber-500/20 rounded-lg pointer-events-none"></div>
          <div className="absolute inset-8 border border-amber-500/10 rounded pointer-events-none"></div>

          {/* Golden Corner Accents */}
          <div className="absolute top-6 left-6 w-10 h-10 border-t-2 border-l-2 border-amber-500/60 rounded-tl"></div>
          <div className="absolute top-0 w-0 h-0 border-t-[40px] border-t-amber-500/10 border-r-[40px] border-r-transparent"></div>
          <div className="absolute top-6 right-6 w-10 h-10 border-t-2 border-r-2 border-amber-500/60 rounded-tr"></div>
          <div className="absolute bottom-6 left-6 w-10 h-10 border-b-2 border-l-2 border-amber-500/60 rounded-bl"></div>
          <div className="absolute bottom-6 right-6 w-10 h-10 border-b-2 border-r-2 border-amber-500/60 rounded-br"></div>

          {/* Background watermark icon */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none">
            <Award className="w-96 h-96 text-amber-500" />
          </div>

          {/* Certification Content Layout */}
          <div className="space-y-6 relative z-10">
            
            {/* Header branding logo */}
            <div className="flex justify-center items-center space-x-3 mb-2">
              <img 
                src={genbiLogo} 
                alt="GenBI Jawa Timur" 
                className="w-12 h-12 rounded-full bg-white p-1 border border-amber-500/30 object-contain shrink-0 shadow"
                referrerPolicy="no-referrer"
              />
              <div className="text-left leading-none">
                <span className="text-[10px] font-mono tracking-widest text-amber-500 uppercase font-black">Generasi Baru Indonesia</span>
                <h4 className="text-xs font-bold text-slate-400 mt-0.5">Kantor Perwakilan Bank Indonesia Provinsi Jawa Timur</h4>
              </div>
            </div>

            <p className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-bold">PIAGAM PENGHARGAAN DIREKTUR KPW BI</p>
            
            <h1 className="text-3xl font-serif font-extrabold text-slate-100 tracking-wide mt-2">
              Sertifikat Keaktifan Anggota
            </h1>
            
            <p className="text-xs text-slate-400 uppercase tracking-widest font-mono">
              Nomor Register: BI-GENBI/2026/REG-{user.id.substring(4, 9).toUpperCase()}
            </p>

            <div className="py-4">
              <p className="text-xs text-slate-400 italic">Piagam kehormatan ini dianugerahkan dengan bangga kepada:</p>
              <h2 className="text-2xl font-bold text-amber-400 font-sans tracking-wide mt-2 underline decoration-amber-500/50 decoration-1 underline-offset-8">
                {user.name}
              </h2>
              <p className="text-xs text-slate-300 mt-2.5 font-mono">
                {user.university} &bull; {user.major}
              </p>
            </div>

            <p className="text-xs text-slate-400 max-w-xl mx-auto leading-relaxed">
              Atas dedikasi luar biasa, partisipasi kepemimpinan aktif, dan keterlibatan berkelanjutan dalam menyukseskan program kerja sosial, edukasi Rupiah CBP, dan perluasan ekosistem pembayaran QRIS pendukung Bank Indonesia sebagai bagian dari dewan aktif <span className="text-slate-200 font-semibold">{user.generation}</span> dengan pencapaian poin keaktifan:
            </p>

            {/* Point Badge Frame */}
            <div className="inline-flex flex-col items-center justify-center px-8 py-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl my-4">
              <span className="text-[10px] uppercase tracking-widest text-amber-500 font-mono font-bold">TOTAL SKOR PENILAIAN</span>
              <span className="text-2xl font-black text-slate-100 font-mono tracking-tight mt-1">★ {user.points} POIN</span>
              <span className="text-[10px] text-emerald-400 font-medium font-mono uppercase tracking-wider mt-0.5">GRADE: AMBASSADOR AKTIF</span>
            </div>

            {/* Signature Area */}
            <div className="grid grid-cols-2 gap-8 pt-8 max-w-lg mx-auto border-t border-slate-900/60 text-left">
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Mengetahui,</span>
                <span className="text-xs font-bold text-slate-300 block mt-6">Rian Hidayat</span>
                <span className="text-[10px] text-slate-500 block leading-tight">Ketua Umum GenBI Wilayah</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Jakarta, 02 Juni 2026</span>
                <div className="inline-block relative">
                  <Shield className="w-7 h-7 text-emerald-500/30 absolute right-0 -top-1" />
                  <span className="text-xs font-bold text-slate-300 block mt-6 relative z-10">KPw Bank Indonesia</span>
                </div>
                <span className="text-[10px] text-slate-500 block leading-tight">Divisi Pengembangan SDM Kelembagaan</span>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
