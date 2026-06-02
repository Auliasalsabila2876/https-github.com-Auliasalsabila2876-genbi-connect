/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { QrCode, ScanLine, Sparkles, CheckCircle2, Ticket, Smartphone, RotateCcw } from 'lucide-react';
import { Event } from '../types';

interface EventScannerProps {
  token: string | null;
  events: Event[];
  onScanSuccess: () => void;
}

export default function EventScanner({ token, events, onScanSuccess }: EventScannerProps) {
  const [qrInput, setQrInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{
    message: string;
    pointsEarned: number;
    eventTitle: string;
  } | null>(null);

  const handleScanClaim = async (code: string) => {
    if (!code.trim()) return;
    setIsScanning(true);
    setErrorMsg('');
    setSuccessData(null);

    try {
      const res = await fetch('/api/events/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ qrCodeUid: code.trim() })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Gagal memproses kode QR.');
      }

      setSuccessData({
        message: data.message,
        pointsEarned: data.pointsEarned,
        eventTitle: data.eventTitle
      });
      setQrInput('');
      
      // Notify parent to refresh statistical dashboards
      onScanSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || 'Pembacaan kode gagal.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* Column 1: QR Laser Simulator Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative flex flex-col justify-between overflow-hidden">
        
        {/* Sweeping laser glow decor */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>

        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center mb-1">
            <ScanLine className="w-5 h-5 text-amber-500 mr-2 shrink-0 animate-bounce" />
            Live QR Scanner Simulator
          </h3>
          <p className="text-xs text-slate-400 mb-6">
            Pindai kode QR absensi dari brosur atau slide presentasi Bank Indonesia untuk mengklaim poin keaktifan.
          </p>

          {/* Interactive framing mock panel */}
          <div className="w-full h-56 bg-slate-950 rounded-xl border border-slate-800 relative flex flex-col items-center justify-center overflow-hidden">
            
            {/* Swiping laser bar */}
            <div className="absolute left-0 right-0 top-0 h-0.5 bg-amber-400 opacity-60 shadow-lg shadow-amber-400/50 animate-[pan-y_3s_infinite_linear]"></div>
            
            {/* Dynamic visual framing corners */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-500 rounded-tl"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-500 rounded-tr"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-500 rounded-bl"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-500 rounded-br"></div>

            {!successData ? (
              <div className="text-center p-4">
                <QrCode className="w-16 h-16 text-slate-700 mx-auto mb-3 animate-pulse" />
                <p className="text-xs font-mono text-slate-500">MENCARI KODE QR VALID...</p>
                <p className="text-[10px] text-slate-600 mt-1">Gunakan tombol cepat di bawah untuk mensimulasikan pemindaian</p>
              </div>
            ) : (
              <div className="text-center p-6 animate-scaleIn">
                <div className="inline-flex p-3 bg-emerald-500/10 rounded-full text-emerald-400 mb-3 border border-emerald-500/20">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h4 className="text-sm font-bold text-emerald-400">Absensi Terverifikasi!</h4>
                <p className="text-[11px] text-slate-400 mt-1 truncate max-w-xs">{successData.eventTitle}</p>
                <div className="mt-3 inline-block px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold rounded-full font-mono">
                  + {successData.pointsEarned} Pts
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Rapid Sim actions for testers */}
        <div className="mt-6">
          <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Simulasikan dengan Event Aktif:</p>
          <div className="grid grid-cols-2 gap-2">
            {events.map(ev => (
              <button
                id={`sim-event-qr-${ev.id}`}
                key={ev.id}
                onClick={() => handleScanClaim(ev.qrCodeUid)}
                disabled={isScanning}
                className="p-2.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs font-medium transition-all text-slate-300 truncate hover:border-amber-500 cursor-pointer"
                title={`Scan QR: ${ev.title}`}
              >
                <div className="font-bold text-amber-500 text-[10px] uppercase font-mono tracking-wider mb-0.5">CLAIM +{ev.pointsReward} PTS</div>
                <div className="truncate text-slate-100">{ev.title}</div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Column 2: Manual text Entry Claim */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative flex flex-col justify-between">
        
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center mb-1">
            <Smartphone className="w-5 h-5 text-amber-500 mr-2 shrink-0" />
            Entri Kode Manual
          </h3>
          <p className="text-xs text-slate-400 mb-6">
            Jika kamera tidak responsif atau mengalami kendala pemindaian, Anda dapat langsung memasukkan Unit ID Token event di bawah.
          </p>

          <form 
            onSubmit={(e) => { e.preventDefault(); handleScanClaim(qrInput); }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-widest mb-1.5">KODE ABSENSI EVENT</label>
              <div className="relative">
                <input
                  id="qr-manual-input"
                  type="text"
                  required
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder="Contoh: qris-cbim-2026"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-slate-700"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium leading-relaxed">
                {errorMsg}
              </div>
            )}

            <button
              id="qr-manual-submit"
              type="submit"
              disabled={isScanning || !qrInput.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 font-bold text-slate-950 text-xs hover:from-amber-400 hover:to-amber-550 shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {isScanning ? 'Mengonfirmasi...' : 'Klaim Absensi & Poin'}
            </button>
          </form>
        </div>

        {/* Guide box */}
        <div className="mt-8 p-4 bg-slate-950/60 rounded-xl border border-slate-800/80">
          <h4 className="text-xs font-bold text-amber-500 mb-1 flex items-center uppercase tracking-wide">
            <Ticket className="w-4 h-4 mr-2" />
            Bantuan Alur Absensi
          </h4>
          <ol className="list-decimal text-[10px] text-slate-400 pl-4 space-y-1.5 leading-relaxed">
            <li>Hadirilah kegiatan resmi GenBI / Bank Indonesia.</li>
            <li>Pindai QR Code yang ditampilkan oleh MC di layar proyektor.</li>
            <li>Atau masukkan Token UID yang dibagikan panitia pasca kegiatan berakhir.</li>
            <li>Poin keaktifan akan masuk dan tercatat di Leaderboard dalam waktu 1 detik!</li>
          </ol>
        </div>

      </div>

    </div>
  );
}
