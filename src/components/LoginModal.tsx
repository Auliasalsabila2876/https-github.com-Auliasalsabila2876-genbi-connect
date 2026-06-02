/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, User as UserIcon, BookOpen, GraduationCap, Phone, Sparkles } from 'lucide-react';
import { User } from '../types';
// @ts-ignore
import genbiLogo from '../assets/images/genbi_logo_jatim_1780389806185.png';

interface LoginModalProps {
  onLoginSuccess: (user: User, token: string) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

export default function LoginModal({ onLoginSuccess, isLoading, setIsLoading }: LoginModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [phone, setPhone] = useState('');
  const [generation, setGeneration] = useState('GenBI 12');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Built-in credential quick fillers for testers
  const demoUsers = [
    { name: 'Admin Beasiswa', email: 'admin@genbiconnect.com', pass: 'Admin123!', role: 'admin' },
    { name: 'Pengurus Harian', email: 'pengurus@genbiconnect.com', pass: 'Pengurus123!', role: 'pengurus' },
    { name: 'Anggota Aktif', email: 'anggota@genbiconnect.com', pass: 'Anggota123!', role: 'anggota' }
  ];

  const handleDemoFill = (demo: typeof demoUsers[0]) => {
    setIsRegister(false);
    setEmail(demo.email);
    setPassword(demo.pass);
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    const payload = isRegister 
      ? { name, email, password, university, major, phone, generation }
      : { email, password };

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi gangguan sistem. Silakan coba lagi.');
      }

      if (isRegister) {
        setSuccessMsg('Akun GenBI berhasil terdaftar! Mengalihkan ke dashboard...');
        setTimeout(() => {
          onLoginSuccess(data.user, data.token);
        }, 1200);
      } else {
        onLoginSuccess(data.user, data.token);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal tersambung dengan server autentikasi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="login-modal-overlay" className="min-h-screen bg-slate-100 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-radial-gradient from-blue-500/10 via-slate-100 to-slate-100">
      
      {/* Upper Logo Section */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <div id="login-launcher-icon" className="inline-flex p-1.5 bg-white rounded-full border border-slate-200/60 shadow-lg mb-4 items-center justify-center w-24 h-24">
          <img 
            src={genbiLogo} 
            alt="GenBI Jawa Timur" 
            className="w-full h-full object-contain rounded-full"
            referrerPolicy="no-referrer"
          />
        </div>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-none">GenBI Jatim Connect</h2>
        <p className="mt-2.5 text-xs text-slate-500 font-semibold leading-relaxed">
          Gerbang Integrasi & Poin Keaktifan Beasiswa Bank Indonesia Wilayah Jawa Timur
        </p>
      </div>

      {/* Main card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-8 w-full max-w-md mx-auto relative overflow-hidden">
        
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#0047AB]/5 rounded-full blur-3xl pointer-events-none"></div>

        {/* Tab Header Selector */}
        <div className="flex border-b border-slate-200 pb-4 mb-6">
          <button
            onClick={() => { setIsRegister(false); setErrorMsg(''); }}
            className={`flex-1 text-center font-bold text-sm pb-2 transition-all cursor-pointer ${
              !isRegister ? 'text-[#0047AB] border-b-2 border-[#0047AB]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Masuk Sesi
          </button>
          <button
            onClick={() => { setIsRegister(true); setErrorMsg(''); }}
            className={`flex-1 text-center font-bold text-sm pb-2 transition-all cursor-pointer ${
              isRegister ? 'text-[#0047AB] border-b-2 border-[#0047AB]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Registrasi Baru
          </button>
        </div>

        {/* Status Messages */}
        {errorMsg && (
          <div className="p-3 mb-4 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium leading-relaxed">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="p-3 mb-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium leading-relaxed flex items-center">
            <Sparkles className="w-4 h-4 mr-2 animate-bounce text-emerald-600" />
            {successMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Nama Lengkap</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-4.5 w-4.5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Rian Hidayat"
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#0047AB]/20 focus:border-[#0047AB] transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Universitas</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="Contoh: UI / ITB"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#0047AB]/20 focus:border-[#0047AB] transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Jurusan</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Ilmu Komputer"
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#0047AB]/20 focus:border-[#0047AB] transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Angkatan GenBI</label>
                  <select
                    value={generation}
                    onChange={(e) => setGeneration(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#0047AB]/20 focus:border-[#0047AB] transition-all font-semibold"
                  >
                    <option value="GenBI 11">GenBI 11 (Senior)</option>
                    <option value="GenBI 12">GenBI 12 (Aktif)</option>
                    <option value="GenBI 13">GenBI 13 (Baru)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Nomor Telepon</label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      placeholder="0812..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#0047AB]/20 focus:border-[#0047AB] transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Alamat Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-4.5 w-4.5 text-slate-400" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rian.admin@genbi.org"
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#0047AB]/20 focus:border-[#0047AB] transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-4.5 w-4.5 text-slate-400" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? "Minimal 6 karakter" : "••••••••"}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#0047AB]/20 focus:border-[#0047AB] transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg bg-[#0047AB] text-white font-bold text-sm shadow-md shadow-[#0047AB]/20 hover:bg-[#003c91] focus:outline-none transition-all disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? 'Menghubungkan...' : isRegister ? 'Daftar Sekarang' : 'Masuk Aplikasi'}
          </button>
        </form>

        {/* Demo Fast Login Area */}
        <div className="mt-6 border-t border-slate-200 pt-5">
          <p className="text-xs text-slate-500 font-bold mb-3 text-center flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-[#0047AB] mr-1.5 shrink-0" />
            Mode Evaluator (Masuk Instan):
          </p>
          <div className="grid grid-cols-3 gap-2">
            {demoUsers.map((demo) => (
              <button
                key={demo.email}
                type="button"
                onClick={() => handleDemoFill(demo)}
                className="px-2 py-1.5 rounded bg-slate-50 text-slate-700 text-[10px] font-bold border border-slate-200 hover:bg-[#0047AB] hover:text-white hover:border-transparent transition-all truncate cursor-pointer"
                title={`${demo.email} (${demo.role})`}
              >
                {demo.name}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
