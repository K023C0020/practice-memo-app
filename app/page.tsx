'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

type Memo = {
  id: string
  content: string
  created_at: string
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [memos, setMemos] = useState<Memo[]>([])
  const [newMemo, setNewMemo] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // ログイン状態の確認
  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getSession()

      if (!data.session) {
        router.push('/login')
        return
      }

      setUser(data.session.user)
      setLoading(false)
    }

    checkUser()
  }, [router])

  // メモ一覧の取得（ユーザーが確定したら実行）
  useEffect(() => {
    if (!user) return

    const fetchMemos = async () => {
      const { data, error } = await supabase
        .from('memos')
        .select('id, content, created_at')
        .order('created_at', { ascending: false })

      if (!error && data) {
        setMemos(data)
      }
    }

    fetchMemos()
  }, [user])

  // メモの追加
  const handleAddMemo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMemo.trim() || !user) return

    const { data, error } = await supabase
      .from('memos')
      .insert({ content: newMemo, user_id: user.id })
      .select('id, content, created_at')
      .single()

    if (!error && data) {
      setMemos([data, ...memos])
      setNewMemo('')
    }
  }

  // メモの削除
  const handleDeleteMemo = async (id: string) => {
    const { error } = await supabase.from('memos').delete().eq('id', id)

    if (!error) {
      setMemos(memos.filter((memo) => memo.id !== id))
    }
  }

  // ログアウト
  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600">メモ一覧</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:underline"
          >
            ログアウト
          </button>
        </div>

        <form onSubmit={handleAddMemo} className="mb-6 flex gap-2">
          <input
            type="text"
            value={newMemo}
            onChange={(e) => setNewMemo(e.target.value)}
            placeholder="新しいメモを入力"
            className="flex-1 rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            追加
          </button>
        </form>

        <ul className="space-y-2">
          {memos.length === 0 && (
            <p className="text-center text-sm text-gray-400">
              まだメモがありません
            </p>
          )}

          {memos.map((memo) => (
            <li
              key={memo.id}
              className="flex items-center justify-between rounded bg-white px-4 py-3 shadow"
            >
              <span>{memo.content}</span>
              <button
                onClick={() => handleDeleteMemo(memo.id)}
                className="text-sm text-red-500 hover:underline"
              >
                削除
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}