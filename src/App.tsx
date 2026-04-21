/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, FormEvent, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  FileText, 
  Mail, 
  Calendar, 
  User, 
  AlertTriangle, 
  Gavel, 
  Filter,
  Download,
  Trash2,
  CheckCircle2,
  Users,
  UserPlus,
  X
} from 'lucide-react';
import { format, isToday, isSameWeek, isSameMonth } from 'date-fns';
import { DisciplineCase, FilterType, Student } from './types';
import { OFFENSE_TYPES, ACTION_TAKEN } from './constants';
import { generateReportPDF, generateLetterPDF } from './lib/pdf';
import { STUDENTS } from './data/students';

export default function App() {
  const [cases, setCases] = useState<DisciplineCase[]>([]);
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [offenseType, setOffenseType] = useState(OFFENSE_TYPES[0]);
  const [actionTaken, setActionTaken] = useState(ACTION_TAKEN[0]);
  const [filterType, setFilterType] = useState<FilterType>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Custom Students State
  const [customStudents, setCustomStudents] = useState<Student[]>([]);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('');
  
  // Autocomplete states
  const [suggestions, setSuggestions] = useState<Student[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);

  const [offenseSuggestions, setOffenseSuggestions] = useState<string[]>([]);
  const [showOffenseSuggestions, setShowOffenseSuggestions] = useState(false);
  const offenseSuggestionRef = useRef<HTMLDivElement>(null);

  // Load from localStorage
  useEffect(() => {
    const savedCases = localStorage.getItem('sk_holy_trinity_discipline');
    if (savedCases) {
      try {
        setCases(JSON.parse(savedCases));
      } catch (e) {
        console.error("Failed to load cases", e);
      }
    }

    const savedStudents = localStorage.getItem('sk_holy_trinity_custom_students');
    if (savedStudents) {
      try {
        setCustomStudents(JSON.parse(savedStudents));
      } catch (e) {
        console.error("Failed to load custom students", e);
      }
    }
  }, []);

  // Save cases to localStorage
  useEffect(() => {
    localStorage.setItem('sk_holy_trinity_discipline', JSON.stringify(cases));
  }, [cases]);

  // Save custom students to localStorage
  useEffect(() => {
    localStorage.setItem('sk_holy_trinity_custom_students', JSON.stringify(customStudents));
  }, [customStudents]);

  // Handle outside click for suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (offenseSuggestionRef.current && !offenseSuggestionRef.current.contains(event.target as Node)) {
        setShowOffenseSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allStudents = useMemo(() => [...STUDENTS, ...customStudents], [customStudents]);

  const handleStudentNameChange = (val: string) => {
    setStudentName(val);
    if (val.trim().length > 0) {
      const filtered = allStudents.filter(s => 
        s.name.toLowerCase().includes(val.toLowerCase())
      ).slice(0, 10); // Limit to 10 suggestions
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setStudentClass('');
    }
  };

  const handleRegisterStudent = (e: FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentClass.trim()) return;

    const newStudent: Student = {
      name: newStudentName,
      class: newStudentClass
    };

    setCustomStudents([...customStudents, newStudent]);
    setNewStudentName('');
    setNewStudentClass('');
    setShowAddStudent(false);
    alert(`Murid ${newStudentName} dari kelas ${newStudentClass} telah didaftarkan.`);
  };

  const handleOffenseChange = (val: string) => {
    setOffenseType(val);
    if (val.trim().length > 0) {
      const filtered = OFFENSE_TYPES.filter(type => 
        type.toLowerCase().includes(val.toLowerCase())
      ).slice(0, 10);
      setOffenseSuggestions(filtered);
      setShowOffenseSuggestions(true);
    } else {
      setOffenseSuggestions([]);
      setShowOffenseSuggestions(false);
    }
  };

  const selectStudent = (name: string, className: string) => {
    setStudentName(name);
    setStudentClass(className);
    setShowSuggestions(false);
  };

  const selectOffense = (type: string) => {
    setOffenseType(type);
    setShowOffenseSuggestions(false);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentClass.trim()) {
      alert("Sila pilih murid daripada senarai cadangan.");
      return;
    }
    
    if (!OFFENSE_TYPES.includes(offenseType)) {
      alert("Sila pilih jenis kesalahan daripada senarai cadangan (Contoh: R01).");
      return;
    }

    const newCase: DisciplineCase = {
      id: crypto.randomUUID(),
      studentName,
      studentClass,
      date,
      offenseType,
      actionTaken,
      createdAt: new Date().toISOString()
    };

    setCases([newCase, ...cases]);
    setStudentName('');
    setStudentClass('');
    setOffenseType('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Hapus rekod ini?")) {
      setCases(cases.filter(c => c.id !== id));
    }
  };

  const studentCaseCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    cases.forEach(c => {
      counts[c.studentName] = (counts[c.studentName] || 0) + 1;
    });
    return counts;
  }, [cases]);

  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      const caseDate = new Date(c.date);
      const now = new Date();
      const count = studentCaseCounts[c.studentName] || 0;
      
      let matchesFilter = false;
      if (filterType === 'today') {
        matchesFilter = isToday(caseDate);
      } else if (filterType === 'weekly') {
        matchesFilter = isSameWeek(caseDate, now);
      } else if (filterType === 'monthly') {
        matchesFilter = isSameMonth(caseDate, now);
      } else if (filterType === 'amaran1') {
        matchesFilter = count > 3;
      } else if (filterType === 'amaran2') {
        matchesFilter = count > 6;
      } else if (filterType === 'amaran3') {
        matchesFilter = count >= 10;
      }

      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        c.studentName.toLowerCase().includes(query) || 
        c.studentClass.toLowerCase().includes(query) ||
        c.offenseType.toLowerCase().includes(query);
      
      return matchesFilter && matchesSearch;
    });
  }, [cases, filterType, searchQuery, studentCaseCounts]);

  const stats = useMemo(() => {
    return {
      total: filteredCases.length,
      today: cases.filter(c => isToday(new Date(c.date))).length
    };
  }, [cases, filteredCases]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      {/* Header */}
      <header className="bg-indigo-900 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tighter">
              SMK LAHAT <span className="text-indigo-300">E-DISIPLIN</span>
            </h1>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setShowAddStudent(true)}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-800 hover:bg-indigo-700 rounded-lg transition-all text-sm font-bold border border-indigo-700 shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              DAFTAR MURID
            </button>
            <div className="text-right hidden sm:block">
              <p className="text-xs uppercase tracking-widest text-indigo-200">Tarikh Semasa</p>
              <p className="font-bold">{format(new Date(), 'dd MMMM yyyy').toUpperCase()}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form */}
        <section className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
              <h2 className="text-xl font-bold text-indigo-900">Kemasukan Rekod Baru</h2>
            </div>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1 relative" ref={suggestionRef}>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  Nama Murid (Cari)
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    value={studentName}
                    onChange={(e) => handleStudentNameChange(e.target.value)}
                    onFocus={() => studentName.length > 0 && setShowSuggestions(true)}
                    placeholder="Masukkan nama murid..."
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 transition-all font-medium"
                    required
                  />
                </div>

                {/* Suggestions Dropdown */}
                <AnimatePresence>
                  {showSuggestions && suggestions.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute z-30 w-full bg-white border border-slate-200 shadow-2xl rounded-xl mt-1 max-h-60 overflow-y-auto overflow-x-hidden"
                    >
                      {suggestions.map((s, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => selectStudent(s.name, s.class)}
                          className="w-full px-4 py-3 text-left hover:bg-indigo-50 border-b border-slate-50 last:border-0 transition-colors flex flex-col"
                        >
                          <span className="font-bold text-slate-800 text-sm">{s.name}</span>
                          <span className="text-xs text-indigo-500 font-medium">{s.class}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  Kelas
                </label>
                <div className="flex items-center gap-3 px-4 py-3 rounded-lg border border-slate-300 bg-slate-100/50 text-slate-600 font-bold">
                  <Users className="w-4 h-4 text-slate-400" />
                  {studentClass || 'Pilih murid untuk lihat kelas'}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  Tarikh Kejadian
                </label>
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 transition-all font-medium"
                  required
                />
              </div>

              <div className="space-y-1 relative" ref={offenseSuggestionRef}>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  Jenis Kesalahan (Cari Kod/Nama)
                </label>
                <div className="relative">
                  <AlertTriangle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    value={offenseType}
                    onChange={(e) => handleOffenseChange(e.target.value)}
                    onFocus={() => offenseType.length > 0 && setShowOffenseSuggestions(true)}
                    placeholder="Contoh: R01 atau Ponteng..."
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 transition-all font-medium"
                    required
                  />
                </div>

                {/* Offense Suggestions Dropdown */}
                <AnimatePresence>
                  {showOffenseSuggestions && offenseSuggestions.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute z-30 w-full bg-white border border-slate-200 shadow-2xl rounded-xl mt-1 max-h-60 overflow-y-auto overflow-x-hidden"
                    >
                      {offenseSuggestions.map((type, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => selectOffense(type)}
                          className="w-full px-4 py-3 text-left hover:bg-indigo-50 border-b border-slate-50 last:border-0 transition-colors"
                        >
                          <span className="text-sm font-bold text-slate-800">{type}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                  Tindakan Diambil
                </label>
                <select 
                  value={actionTaken}
                  onChange={(e) => setActionTaken(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50 transition-all font-medium appearance-none"
                >
                  {ACTION_TAKEN.map(action => (
                    <option key={action} value={action}>{action}</option>
                  ))}
                </select>
              </div>

              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all mt-4 uppercase tracking-widest active:scale-95"
              >
                Simpan Rekod
              </button>
            </form>

            <AnimatePresence>
              {showSuccess && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-4 p-3 bg-emerald-50 text-emerald-700 rounded-xl flex items-center gap-2 text-sm font-bold border border-emerald-100"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Rekod telah berjaya disimpan!
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-1">Kes Hari Ini</h3>
              <p className="text-4xl font-black">{stats.today}</p>
              <div className="mt-4 flex items-center gap-2 text-indigo-100 text-xs font-medium opacity-80">
                <FileText className="w-4 h-4" />
                <span>Jumlah kes dalam pangkalan data: {cases.length}</span>
              </div>
            </div>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-indigo-500 rounded-full blur-2xl opacity-50" />
          </div>
        </section>

        {/* Right Column: List and Filters */}
        <section className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col">
            {/* Filter Bar */}
            <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-indigo-900 uppercase">Paparan Kes</h2>
              
              <div className="flex flex-wrap gap-2">
                {(['today', 'weekly', 'monthly', 'amaran1', 'amaran2', 'amaran3'] as FilterType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                      filterType === type 
                        ? (type.startsWith('amaran') ? 'bg-rose-600 text-white shadow-md' : 'bg-indigo-600 text-white shadow-md')
                        : 'bg-white border border-slate-300 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {type === 'today' ? 'Harian' : 
                     type === 'weekly' ? 'Mingguan' : 
                     type === 'monthly' ? 'Bulanan' : 
                     type === 'amaran1' ? 'Amaran 1 (>3 Kes)' :
                     type === 'amaran2' ? 'Amaran 2 (>6 Kes)' :
                     'Amaran 3 (≥10 Kes)'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Cari murid atau kelas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                  />
                </div>

                <button 
                  onClick={() => generateReportPDF(filteredCases, `Laporan Disiplin (${filterType})`)}
                  className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 border border-rose-200 rounded font-bold text-xs hover:bg-rose-100 transition-all shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>LAPORAN</span>
                </button>
              </div>
            </div>

            {/* List */}
            <div className="overflow-x-auto grow">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-white shadow-sm z-20">
                  <tr className="text-xs uppercase text-slate-400 font-bold border-b border-slate-100">
                    <th className="p-4 pl-6 text-indigo-900">Nama Pelajar</th>
                    <th className="p-4">Kelas</th>
                    <th className="p-4">Tarikh</th>
                    <th className="p-4">Kesalahan</th>
                    <th className="p-4 text-right pr-6">Opsyen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredCases.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-bold uppercase tracking-widest">
                        Tiada rekod ditemui.
                      </td>
                    </tr>
                  ) : (
                    filteredCases.map((c) => (
                      <motion.tr 
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        key={c.id} 
                        className="hover:bg-indigo-50/30 transition-colors"
                      >
                        <td className="p-4 pl-6">
                          <p className="font-bold text-slate-800 leading-tight">{c.studentName}</p>
                        </td>
                        <td className="p-4">
                          <span className="text-[10px] font-black bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded tracking-tighter uppercase whitespace-nowrap">
                            {c.studentClass}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 font-medium">{format(new Date(c.date), 'dd/MM/yyyy')}</td>
                        <td className="p-4">
                          <p className="text-xs font-bold text-slate-700">{c.offenseType}</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-tighter">{c.actionTaken}</p>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => generateLetterPDF(c)}
                              className="px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded font-bold text-[10px] hover:bg-emerald-100 transition-all uppercase tracking-wider"
                              title="Jana Surat"
                            >
                              SURAT
                            </button>
                            <button 
                              onClick={() => handleDelete(c.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 transition-all"
                              title="Hapus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="p-4 bg-slate-50 border-t flex items-center justify-between">
              <p className="text-xs text-slate-500 font-medium">
                Jumlah paparan: <span className="text-indigo-600 font-bold uppercase tracking-wider">{filteredCases.length} rekod aktif</span>
              </p>
              <div className="flex gap-2 text-[10px] font-bold text-slate-400">
                <span>VER 2.1</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Branding */}
      <footer className="mt-12 text-center text-slate-400">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em]">&copy; 2026 SMK LAHAT. Sitem E-Disiplin Bersepadu.</p>
      </footer>

      {/* Add Student Modal */}
      <AnimatePresence>
        {showAddStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddStudent(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="bg-indigo-900 p-6 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-800 rounded-lg">
                    <UserPlus className="w-5 h-5 text-indigo-200" />
                  </div>
                  <h3 className="text-xl font-bold">Daftar Murid Baru</h3>
                </div>
                <button 
                  onClick={() => setShowAddStudent(false)}
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleRegisterStudent} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nama Penuh Murid</label>
                  <input 
                    type="text" 
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="Contoh: Muhammad Ali"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Kelas</label>
                  <input 
                    type="text" 
                    value={newStudentClass}
                    onChange={(e) => setNewStudentClass(e.target.value)}
                    placeholder="Contoh: 4 ALFA"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                    required
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowAddStudent(false)}
                    className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all uppercase tracking-widest text-xs"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg uppercase tracking-widest text-xs"
                  >
                    Daftar Sekarang
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
