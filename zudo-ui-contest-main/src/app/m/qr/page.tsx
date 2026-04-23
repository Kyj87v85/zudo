'use client'

import { useState, useCallback } from 'react'
import { ArrowLeft, RefreshCw, Download, Shield } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useProfile } from '@/hooks/useAuth'
import { useStudentQrCode, useGenerateQrCode } from '@/hooks/useQR'
import { StudentQrCode } from '@/components/qr/StudentQrCode'
import { motion, AnimatePresence } from 'framer-motion'
import { mockStudentInfo } from '@/lib/mock-data'

export default function QrPage() {
  const router = useRouter()
  const { data: profile, isLoading: profileLoading } = useProfile()
  const studentId = profile?.id

  const [downloadFn, setDownloadFn] = useState<(() => Promise<void>) | null>(null)

  const handleDownloadReady = useCallback((fn: () => Promise<void>) => {
    setDownloadFn(() => fn)
  }, [])

  const handleDownload = useCallback(async () => {
    if (downloadFn) {
      await downloadFn()
    }
  }, [downloadFn])

  const {
    data: qrCode,
    isLoading: codeLoading,
    error: codeError,
  } = useStudentQrCode(studentId ?? undefined)

  const generateQrCode = useGenerateQrCode()

  const handleBack = () => {
    router.back()
  }

  const handleRefresh = () => {
    // Mock에서는 데이터가 항상 존재하므로 알림만 표시
    alert('QR 코드를 갱신했습니다! (데모)')
  }

  const isLoading = profileLoading || codeLoading || generateQrCode.isPending
  const error = codeError

  return (
    <motion.div 
      animate={{ backgroundColor: ['#000000', '#1a0033', '#000033', '#000000'] }}
      transition={{ duration: 10, repeat: Infinity }}
      className="min-h-dvh flex flex-col relative overflow-hidden"
    >
      {/* Laser Beam Overlays */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          animate={{ x: [-500, 1000], opacity: [0, 0.5, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
          className="absolute h-1 w-full bg-cyan-400 blur-sm z-0"
          style={{ top: `${20 + i * 15}%`, rotate: '45deg' }}
        />
      ))}

      <div className="h-safe-top shrink-0" />

      {/* 헤더 */}
      <header className="flex items-center justify-between px-4 py-3 relative z-10 bg-black/50 backdrop-blur-xl border-b-4 border-cyan-400">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="p-2 -ml-2 rounded-full hover:bg-cyan-400/20 transition-all active:scale-90"
          >
            <ArrowLeft className="w-8 h-8 text-cyan-400" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-white italic tracking-widest [text-shadow:0_0_10px_#00ffff]">SECURITY SCAN</h1>
            {profile?.full_name && (
              <p className="text-xs font-bold text-cyan-400 uppercase tracking-tighter">ACCESS GRANTED: {profile.full_name}</p>
            )}
          </div>
        </div>

        <button
          onClick={handleRefresh}
          className="p-2 rounded-full bg-black border-2 border-cyan-400 shadow-[0_0_15px_#00ffff]"
        >
          <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin" />
        </button>
      </header>

      {/* 메인 컨텐츠 */}
      <div className="flex-1 flex flex-col items-center justify-center px-3 py-4 pb-safe relative z-10">
        <div className="relative p-8">
          {/* Scanning Box Effect */}
          <motion.div 
            animate={{ 
              boxShadow: [
                '0 0 40px #00ffff, inset 0 0 40px #00ffff',
                '0 0 80px #ff00ff, inset 0 0 80px #ff00ff',
                '0 0 40px #00ffff, inset 0 0 40px #00ffff'
              ]
            }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="absolute inset-0 border-4 border-white rounded-[2rem]"
          />
          
          <div className="bg-white p-4 rounded-2xl shadow-inner relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-cyan-400/10 to-transparent pointer-events-none" />
            <AnimatePresence mode="wait">
              {!studentId && !profileLoading ? (
                <div className="text-center p-10 font-black text-red-600">
                  <Shield className="w-12 h-12 mx-auto mb-2 animate-bounce" />
                  ERROR: NO ID
                </div>
              ) : (
                <StudentQrCode
                  studentId={studentId || ''}
                  qrCode={qrCode ?? null}
                  studentName={profile?.full_name || undefined}
                  studentNumber={mockStudentInfo.student_number}
                  isLoading={isLoading}
                  error={error}
                  onRefresh={handleRefresh}
                  onDownloadReady={handleDownloadReady}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* QR 코드 다운로드 버튼 */}
        <AnimatePresence>
          {downloadFn && !isLoading && qrCode && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.1, rotate: [0, 2, -2, 0] }}
              onClick={handleDownload}
              className="mt-12 px-10 py-5 bg-cyan-400 text-black font-black text-2xl 
                         rounded-full shadow-[0_0_30px_#00ffff] border-4 border-white
                         flex items-center gap-3 transition-all"
            >
              <Download className="w-8 h-8 animate-bounce" />
              QR 코드 납치하기
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="absolute bottom-5 left-0 w-full text-center pointer-events-none opacity-30">
        <p className="text-[10px] font-mono text-white tracking-[1em]">CRITICAL SECURITY PROTOCOL ACTIVE</p>
      </div>
    </motion.div>
  )
}
