import {
  requestTransactionAnalysis,
  normalizeDateForAI,
  type AIHistoryTransaction,
  type AIAnalysisStatus,
  type AIAnalysisResponse,
} from '../services/ai-transaction-service';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { supabase } from '@/lib/supabase';

export type Transaction = {
  id: string;
  date: string;
  type: 'Pemasukan' | 'Pengeluaran';
  description: string;
  amount: number;
  source: string;
  category?: string;
  note: string;
  proof: string;
};

export type AccountSettings = { username: string; password: string; name: string; email: string; photo: string };
export type Role = 'admin' | 'user';
export type AnomalyStatus = 'Perlu Ditinjau' | 'Terkonfirmasi' | 'Tidak terbukti anomali';
export type SavedAIAnalysis = {
  transactionId: string;
  status: AIAnalysisStatus;
  result: Record<string, unknown>;
  analyzedAt: string;
};

type AnalysisRow = {
  transaction_id: string;
  status: string;
  result_json: string | Record<string, unknown>;
  analyzed_at: string;
};
type AccountRow = AccountSettings & { role: Role };

type FinanceContextValue = {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  anomalyStatuses: Record<string, AnomalyStatus>;
  setAnomalyStatus: (transactionId: string, status: AnomalyStatus) => void;
  getAccount: (role: Role) => AccountSettings;
  authenticate: (username: string, password: string) => Role | null;
  updateProfile: (role: Role, name: string, email: string) => void;
  updateProfilePhoto: (role: Role, photo: string) => void;
  updateUsername: (role: Role, username: string) => boolean;
  updatePassword: (role: Role, currentPassword: string, newPassword: string) => boolean;
  transactionAnalyses: Record<string, SavedAIAnalysis>;
  addTransactionWithAnalysis: (
    transaction: Omit<Transaction, 'id'>
  ) => Promise<SavedAIAnalysis>;
};

function getEvidenceTransactionId(
  resultJson: string | Record<string, unknown> | null | undefined
): string | null {
  if (!resultJson) return null;
  try {
    const parsed = (
      typeof resultJson === 'string' ? JSON.parse(resultJson) : resultJson
    ) as Record<string, any>;

    return (
      parsed?.analysis?.evidence?.transaction_id ??
      parsed?.evidence?.transaction_id ??
      null
    );
  } catch {
    return null;
  }
}

const defaultAccounts: Record<Role, AccountSettings> = {
  admin: { username: '24880100A', password: 'admin', name: 'Rifa', email: 'rifa@kasino.id', photo: '' },
  user: { username: '24880100U', password: 'user', name: 'Pengguna Kasino', email: 'user@kasino.id', photo: '' },
};

const anomalyStatusValues: AnomalyStatus[] = ['Perlu Ditinjau', 'Terkonfirmasi', 'Tidak terbukti anomali'];

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState(defaultAccounts);
  const [anomalyStatuses, setAnomalyStatuses] = useState<Record<string, AnomalyStatus>>({});
  const [ready, setReady] = useState(false);
  const [transactionAnalyses, setTransactionAnalyses] =
    useState<Record<string, SavedAIAnalysis>>({});

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      const [
        transactionsRes,
        accountsRes,
        statusesRes,
        analysesRes,
      ] = await Promise.all([
        supabase
          .from('transactions')
          .select('id, date, type, description, amount, source, category, note, proof')
          .order('id', { ascending: false }),
        supabase
          .from('accounts')
          .select('role, username, password, name, email, photo'),
        supabase
          .from('anomaly_statuses')
          .select('transaction_id, status'),
        supabase
          .from('transaction_analyses')
          .select('transaction_id, status, result_json, analyzed_at'),
      ]);

      if (!active) return;

      if (transactionsRes.error) console.error('Gagal membaca transaksi dari Supabase:', transactionsRes.error);
      if (accountsRes.error) console.error('Gagal membaca akun dari Supabase:', accountsRes.error);
      if (statusesRes.error) console.error('Gagal membaca status anomali dari Supabase:', statusesRes.error);
      if (analysesRes.error) console.error('Gagal membaca analisis AI dari Supabase:', analysesRes.error);

      setTransactions((transactionsRes.data as Transaction[]) ?? []);
      setAccounts((current) => {
        const next = { ...current };
        for (const row of (accountsRes.data as AccountRow[]) ?? []) {
          next[row.role] = { username: row.username, password: row.password, name: row.name, email: row.email, photo: row.photo };
        }
        return next;
      });
      const statuses: Record<string, AnomalyStatus> = {};
      for (const row of (statusesRes.data as { transaction_id: string; status: string }[]) ?? []) {
        if (anomalyStatusValues.includes(row.status as AnomalyStatus)) statuses[row.transaction_id] = row.status as AnomalyStatus;
      }
      setAnomalyStatuses(statuses);
      const analyses: Record<string, SavedAIAnalysis> = {};

      for (const row of (analysesRes.data as AnalysisRow[]) ?? []) {
        try {
          const result = (
            typeof row.result_json === 'string'
              ? JSON.parse(row.result_json)
              : row.result_json
          ) as Record<string, unknown>;

          const validStatuses: AIAnalysisStatus[] = [
            'normal',
            'needs_review',
            'suspected_anomaly',
            'analysis_failed',
          ];

          const status = validStatuses.includes(
            row.status as AIAnalysisStatus
          )
            ? (row.status as AIAnalysisStatus)
            : 'analysis_failed';

          analyses[row.transaction_id] = {
            transactionId: row.transaction_id,
            status,
            result,
            analyzedAt: row.analyzed_at,
          };
        } catch (error) {
          console.error(
            'Gagal membaca hasil analisis transaksi:',
            row.transaction_id,
            error,
          );
        }
      }

      setTransactionAnalyses(analyses);
      setReady(true);
    };
    loadData().catch((error) => {
      console.error('Gagal membaca database Supabase:', error);
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const category = transaction.category ?? '';
    setTransactions((current) => [{ ...transaction, category, id }, ...current]);
    void supabase
      .from('transactions')
      .insert({
        id,
        date: transaction.date,
        type: transaction.type,
        description: transaction.description,
        amount: transaction.amount,
        source: transaction.source,
        category,
        note: transaction.note,
        proof: transaction.proof,
      })
      .then(({ error }) => {
        if (error) console.error('Gagal menyimpan transaksi ke Supabase:', error);
      });
  }, []);

  const addTransactionWithAnalysis = useCallback(
  async (
    transaction: Omit<Transaction, 'id'>
  ): Promise<SavedAIAnalysis> => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const category = transaction.category ?? '';

    const newTransaction: Transaction = {
      ...transaction,
      category,
      id,
    };

    let analysisStatus: AIAnalysisStatus = 'analysis_failed';

    let analysisResult: Record<string, unknown> = {
      success: false,
      status: 'analysis_failed',
      message: 'Analisis AI belum berhasil dilakukan.',
    };

    try {
      // Ambil histori transaksi dari Supabase.
      const [
        historyTxRes,
        historyAnalysesRes,
      ] = await Promise.all([
        supabase
          .from('transactions')
          .select('id, date, type, description, amount, source, category, note, proof'),
        supabase
          .from('transaction_analyses')
          .select('transaction_id, status, result_json, analyzed_at'),
      ]);

      const historyTransactions = (historyTxRes.data as Transaction[]) ?? [];
      const historyAnalyses = (historyAnalysesRes.data as AnalysisRow[]) ?? [];

      const analysisMap = new Map(
        historyAnalyses.map((row) => [
          row.transaction_id,
          row.result_json,
        ])
      );

      // Ubah histori frontend ke format backend.
      const history: AIHistoryTransaction[] = [];

      for (const item of historyTransactions) {
        try {
          const transactionDate = normalizeDateForAI(item.date);

          const evidenceTransactionId = getEvidenceTransactionId(
            analysisMap.get(item.id) || ''
          );

          history.push({
            transaction_date: transactionDate,
            transaction_type:
              item.type === 'Pemasukan' ? 'income' : 'expense',
            amount: Number(item.amount),
            category: item.category || 'other',
            source: item.source || null,
            evidence_transaction_id: evidenceTransactionId,
          });
        } catch {
          // Histori dengan format tanggal yang tidak dikenal dilewati.
          console.warn(
            'Histori dilewati karena format tanggal tidak valid:',
            item.id,
            item.date
          );
        }
      }

      // Kirim transaksi baru dan histori ke FastAPI.
      const response: AIAnalysisResponse =
        await requestTransactionAnalysis({
          transactionId: id,
          date: transaction.date,
          type: transaction.type,
          amount: transaction.amount,
          category: category || 'other',
          source: transaction.source,
          description: transaction.description,
          proof: transaction.proof,
          history,
        });

      const returnedStatus = response.analysis.status;

      const validStatuses: AIAnalysisStatus[] = [
        'normal',
        'needs_review',
        'suspected_anomaly',
      ];

      analysisStatus = validStatuses.includes(
        returnedStatus as AIAnalysisStatus
      )
        ? (returnedStatus as AIAnalysisStatus)
        : 'needs_review';

      analysisResult = response as unknown as Record<string, unknown>;
    } catch (error) {
      console.error('Analisis AI gagal:', error);

      analysisStatus = 'analysis_failed';

      analysisResult = {
        success: false,
        status: 'analysis_failed',
        message:
          error instanceof Error
            ? error.message
            : 'Backend AI tidak dapat dihubungi.',
      };
    }

    const analyzedAt = new Date().toISOString();

    const savedAnalysis: SavedAIAnalysis = {
      transactionId: id,
      status: analysisStatus,
      result: analysisResult,
      analyzedAt,
    };

    // Simpan transaksi dan hasil analisis ke Supabase.
    const { error: txError } = await supabase.from('transactions').insert({
      id,
      date: transaction.date,
      type: transaction.type,
      description: transaction.description,
      amount: transaction.amount,
      source: transaction.source,
      category,
      note: transaction.note,
      proof: transaction.proof,
    });
    if (txError) {
      throw new Error(`Gagal menyimpan transaksi ke Supabase: ${txError.message}`);
    }

    const { error: analysisError } = await supabase
      .from('transaction_analyses')
      .upsert(
        {
          transaction_id: id,
          status: analysisStatus,
          result_json: analysisResult,
          analyzed_at: analyzedAt,
        },
        { onConflict: 'transaction_id' },
      );
    if (analysisError) {
      console.error('Gagal menyimpan analisis AI ke Supabase:', analysisError);
    }

    setTransactions((current) => [
      newTransaction,
      ...current,
    ]);

    setTransactionAnalyses((current) => ({
      ...current,
      [id]: savedAnalysis,
    }));

    return savedAnalysis;
  },
  []
);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((current) => current.filter((t) => t.id !== id));
    void supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .then(({ error }) => {
        if (error) console.error('Gagal menghapus transaksi dari Supabase:', error);
      });
    setAnomalyStatuses((current) => {
      if (!(id in current)) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });
    void supabase
      .from('anomaly_statuses')
      .delete()
      .eq('transaction_id', id)
      .then(({ error }) => {
        if (error) console.error('Gagal menghapus status anomali dari Supabase:', error);
      });
    setTransactionAnalyses((current) => {
      if (!(id in current)) return current;

      const next = { ...current };
      delete next[id];

      return next;
    });

    void supabase
      .from('transaction_analyses')
      .delete()
      .eq('transaction_id', id)
      .then(({ error }) => {
        if (error) console.error('Gagal menghapus analisis AI dari Supabase:', error);
      });
  }, []);

  const setAnomalyStatus = useCallback((transactionId: string, status: AnomalyStatus) => {
    setAnomalyStatuses((current) => ({ ...current, [transactionId]: status }));
    void supabase
      .from('anomaly_statuses')
      .upsert({ transaction_id: transactionId, status }, { onConflict: 'transaction_id' })
      .then(({ error }) => {
        if (error) console.error('Gagal menyimpan status anomali ke Supabase:', error);
      });
  }, []);

  const value = useMemo<FinanceContextValue>(() => ({
    transactions,
    addTransaction,
    deleteTransaction,
    anomalyStatuses,
    setAnomalyStatus,
    transactionAnalyses,
    addTransactionWithAnalysis,
    getAccount: (role) => accounts[role],
    authenticate: (username, password) => {
      const normalized = username.trim().toLowerCase();
      const role = (Object.keys(accounts) as Role[]).find((key) => accounts[key].username.toLowerCase() === normalized && accounts[key].password === password);
      return role ?? null;
    },
    updateProfile: (role, name, email) => {
      setAccounts((current) => ({ ...current, [role]: { ...current[role], name, email } }));
      void supabase.from('accounts').update({ name, email }).eq('role', role).then(({ error }) => {
        if (error) console.error('Gagal menyimpan profil ke Supabase:', error);
      });
    },
    updateProfilePhoto: (role, photo) => {
      setAccounts((current) => ({ ...current, [role]: { ...current[role], photo } }));
      void supabase.from('accounts').update({ photo }).eq('role', role).then(({ error }) => {
        if (error) console.error('Gagal menyimpan foto profil ke Supabase:', error);
      });
    },
    updateUsername: (role, username) => {
      const normalized = username.trim();
      if (!normalized || (Object.keys(accounts) as Role[]).some((key) => key !== role && accounts[key].username.toLowerCase() === normalized.toLowerCase())) return false;
      setAccounts((current) => ({ ...current, [role]: { ...current[role], username: normalized } }));
      void supabase.from('accounts').update({ username: normalized }).eq('role', role).then(({ error }) => {
        if (error) console.error('Gagal menyimpan username ke Supabase:', error);
      });
      return true;
    },
    updatePassword: (role, currentPassword, newPassword) => {
      if (accounts[role].password !== currentPassword || !newPassword) return false;
      setAccounts((current) => ({ ...current, [role]: { ...current[role], password: newPassword } }));
      void supabase.from('accounts').update({ password: newPassword }).eq('role', role).then(({ error }) => {
        if (error) console.error('Gagal menyimpan password ke Supabase:', error);
      });
      return true;
    },
  }), [
    transactions,
    accounts,
    anomalyStatuses,
    transactionAnalyses,
    addTransaction,
    addTransactionWithAnalysis,
    deleteTransaction,
    setAnomalyStatus,
  ]);

  return (
    <FinanceContext.Provider value={value}>
      {ready ? children : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
          <ActivityIndicator color="#142F70" />
          <Text style={{ color: '#142F70', marginTop: 8 }}>Memuat database...</Text>
        </View>
      )}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance harus digunakan di dalam FinanceProvider.');
  return context;
}
