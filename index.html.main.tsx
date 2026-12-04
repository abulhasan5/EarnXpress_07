import React, { useState } from 'react';
import { 
  Home, CheckSquare, Sparkles, Wallet, User as UserIcon, 
  Coins, LogOut, CheckCircle2, Clock, Smartphone, PlaySquare, Award, Flame, Users, ArrowRight 
} from 'lucide-react';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  points: number;
  totalEarned: number;
  referralCode: string;
  referralCount: number;
  streak: number;
  lastDailyClaim?: string;
  spinsLeft: number;
  isAdmin: boolean;
  avatar: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  reward: number;
  type: 'youtube' | 'app' | 'social' | 'survey' | 'quiz';
  url?: string;
  durationSeconds: number;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  method: 'bKash' | 'Nagad' | 'Rocket' | 'Binance' | 'Recharge';
  accountNo: string;
  points: number;
  amountBDT: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Paid';
  date: string;
}

const INITIAL_USER: User = {
  id: 'usr_001',
  name: 'ব্যবহারকারী',
  phone: '01700000000',
  email: 'user@earnxpress.com',
  points: 1000,
  totalEarned: 1000,
  referralCode: 'EARN100',
  referralCount: 0,
  streak: 1,
  spinsLeft: 5,
  isAdmin: false,
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
};

const INITIAL_TASKS: Task[] = [
  {
    id: 'tsk_1',
    title: 'ইউটিউব ভিডিও দেখুন এবং সাবস্ক্রাইব করুন',
    description: 'ভিডিওটি কমপক্ষে ১ মিনিট দেখে লাইক ও চ্যানেল সাবস্ক্রাইব করুন।',
    reward: 100,
    type: 'youtube',
    durationSeconds: 30,
  },
  {
    id: 'tsk_2',
    title: 'অ্যান্ড্রয়েড অ্যাপ ইনস্টল করুন',
    description: 'স্পন্সর অ্যাপ ডাউনলোড করে ওপেন করুন।',
    reward: 200,
    type: 'app',
    durationSeconds: 30,
  }
];

export default function App() {
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [activeTab, setActiveTab] = useState<'home' | 'earn' | 'spin' | 'wallet' | 'profile'>('home');
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [timerCount, setTimerCount] = useState<number>(0);

  // Withdrawal state
  const [method, setMethod] = useState<'bKash' | 'Nagad' | 'Rocket' | 'Binance' | 'Recharge'>('bKash');
  const [accountNo, setAccountNo] = useState('');
  const [withdrawPoints, setWithdrawPoints] = useState<number>(2000);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Spin state
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const prizes = [50, 100, 250, 500, 20, 1000, 10, 200];

  const handleClaimDailyBonus = () => {
    const today = new Date().toISOString().split('T')[0];
    if (user.lastDailyClaim === today) {
      alert('আজকের বোনাস ইতোমধ্যে নেওয়া হয়েছে!');
      return;
    }
    setUser(prev => ({
      ...prev,
      points: prev.points + 100,
      totalEarned: prev.totalEarned + 100,
      streak: prev.streak + 1,
      lastDailyClaim: today,
    }));
    alert('সফলভাবে ১০০ পয়েন্ট ডেইলি বোনাস ক্লেইম করা হয়েছে!');
  };

  const handleStartTask = (task: Task) => {
    setActiveTask(task);
    setTimerCount(task.durationSeconds);
    const interval = setInterval(() => {
      setTimerCount(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleClaimReward = () => {
    if (!activeTask) return;
    setUser(prev => ({
      ...prev,
      points: prev.points + activeTask.reward,
      totalEarned: prev.totalEarned + activeTask.reward,
    }));
    setActiveTask(null);
    alert('টাস্ক রিওয়ার্ড সফলভাবে যোগ হয়েছে!');
  };

  const handleSpin = () => {
    if (spinning || user.spinsLeft <= 0) return;
    setSpinning(true);
    const prizeIndex = Math.floor(Math.random() * prizes.length);
    const wonAmount = prizes[prizeIndex];
    setRotation(1800 + (prizes.length - prizeIndex) * 45 - 22.5);

    setTimeout(() => {
      setSpinning(false);
      setUser(prev => ({
        ...prev,
        points: prev.points + wonAmount,
        totalEarned: prev.totalEarned + wonAmount,
        spinsLeft: prev.spinsLeft - 1,
      }));
      alert(`অভিনন্দন! আপনি স্পিন করে ${wonAmount} পয়েন্ট জিতেছেন!`);
    }, 4000);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!accountNo.trim()) {
      setErrorMsg('সঠিক অ্যাকাউন্ট নম্বর দিন।');
      return;
    }
    if (withdrawPoints > user.points) {
      setErrorMsg('পর্যাপ্ত পয়েন্ট নেই!');
      return;
    }

    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      userId: user.id,
      userName: user.name,
      method,
      accountNo,
      points: withdrawPoints,
      amountBDT: withdrawPoints / 10,
      status: 'Pending',
      date: new Date().toLocaleString(),
    };

    setTransactions(prev => [newTx, ...prev]);
    setUser(prev => ({ ...prev, points: prev.points - withdrawPoints }));
    setSuccessMsg('উইথড্র রিকোয়েস্ট সফলভাবে জমা হয়েছে!');
    setAccountNo('');
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-900 pb-20">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-blue-700 to-sky-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center font-black text-xl">⚡</div>
            <div>
              <h1 className="font-extrabold text-lg">Earn<span className="text-amber-300">Xpress</span></h1>
              <p className="text-[10px] text-blue-100">ইউজার প্যানেল</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full">
              <Coins className="w-4 h-4 text-amber-300" />
              <span className="font-bold text-sm text-amber-200">{user.points.toLocaleString()} pts</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-700 to-sky-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-extrabold">স্বাগতম, {user.name}!</h2>
                <p className="text-blue-100 text-xs mt-1">টাস্ক পূরণ করুন ও বিকাশ/নগদে পেমেন্ট তুলুন।</p>
              </div>
              <button onClick={handleClaimDailyBonus} className="px-5 py-2.5 bg-amber-400 text-slate-950 font-bold rounded-xl text-xs cursor-pointer">
                ডেইলি বোনাস নিন
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border">
                <span className="text-xs text-slate-500">ব্যালেন্স</span>
                <div className="text-2xl font-black">{user.points} pts</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border">
                <span className="text-xs text-slate-500">মোট আয়</span>
                <div className="text-2xl font-black">{user.totalEarned} pts</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border">
                <span className="text-xs text-slate-500">ডেইলি স্ট্রিক</span>
                <div className="text-2xl font-black">{user.streak} দিন</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border">
                <span className="text-xs text-slate-500">রেফারেল</span>
                <div className="text-2xl font-black">{user.referralCount} জন</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'earn' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">টাস্ক ওয়াল</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tasks.map((task) => (
                <div key={task.id} className="bg-white p-5 rounded-2xl border flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-sm">{task.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{task.description}</p>
                    <span className="inline-block mt-2 px-2.5 py-0.5 bg-amber-100 text-amber-800 rounded text-xs font-bold">+{task.reward} pts</span>
                  </div>
                  <button onClick={() => handleStartTask(task)} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold cursor-pointer">
                    শুরু করুন
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'spin' && (
          <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border text-center space-y-6">
            <h2 className="text-xl font-bold">লাকি স্পিন হুইল</h2>
            <p className="text-xs text-slate-500">বাকি স্পিন: {user.spinsLeft} টি</p>
            <div className="relative w-64 h-64 mx-auto rounded-full border-8 border-slate-900 overflow-hidden flex items-center justify-center bg-slate-900 transition-all duration-[4000ms]" style={{ transform: `rotate(${rotation}deg)` }}>
              {prizes.map((p, i) => (
                <div key={i} className="absolute inset-0 flex items-start justify-center pt-4 text-white font-bold text-xs" style={{ transform: `rotate(${i * 45}deg)` }}>
                  {p}
                </div>
              ))}
            </div>
            <button onClick={handleSpin} disabled={spinning || user.spinsLeft <= 0} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm cursor-pointer">
              {spinning ? 'ঘুরছে...' : 'স্পিন করুন'}
            </button>
          </div>
        )}

        {activeTab === 'wallet' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border space-y-4">
              <h3 className="font-bold text-lg">উইথড্র রিকোয়েস্ট</h3>
              {successMsg && <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl">{successMsg}</div>}
              {errorMsg && <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl">{errorMsg}</div>}
              <form onSubmit={handleWithdrawSubmit} className="space-y-3">
                <select value={method} onChange={(e) => setMethod(e.target.value as any)} className="w-full p-3 bg-slate-50 border rounded-xl text-sm">
                  <option value="bKash">বিকাশ</option>
                  <option value="Nagad">নগদ</option>
                  <option value="Rocket">রকেট</option>
                  <option value="Binance">বাইন্যান্স</option>
                </select>
                <input type="text" value={accountNo} onChange={(e) => setAccountNo(e.target.value)} placeholder="অ্যাকাউন্ট নম্বর" className="w-full p-3 bg-slate-50 border rounded-xl text-sm" required />
                <select value={withdrawPoints} onChange={(e) => setWithdrawPoints(Number(e.target.value))} className="w-full p-3 bg-slate-50 border rounded-xl text-sm">
                  <option value={2000}>২০০০ পয়েন্ট (৳ ২০০)</option>
                  <option value={5000}>৫০০০ পয়েন্ট (৳ ৫০০)</option>
                </select>
                <button type="submit" className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl text-sm cursor-pointer">উইথড্র করুন</button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-3xl border space-y-4">
              <h3 className="font-bold text-lg">লেনদেন ইতিহাস</h3>
              <div className="space-y-2">
                {transactions.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">কোনো লেনদেন নেই।</p>
                ) : (
                  transactions.map((tx) => (
                    <div key={tx.id} className="p-3 bg-slate-50 border rounded-xl flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold">{tx.method} ({tx.accountNo})</p>
                        <span className="text-slate-400">{tx.date}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">৳ {tx.amountBDT}</p>
                        <span className="text-amber-600">{tx.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-md mx-auto bg-white rounded-3xl p-6 border text-center space-y-4">
            <img src={user.avatar} alt="" className="w-20 h-20 rounded-full mx-auto object-cover ring-4 ring-slate-100" />
            <h2 className="text-xl font-bold">{user.name}</h2>
            <p className="text-xs text-slate-500">{user.phone}</p>
            <div className="p-4 bg-slate-50 rounded-2xl border text-left space-y-1">
              <span className="text-xs font-bold text-slate-700">রেফারেল কোড:</span>
              <div className="font-mono font-bold text-blue-600">{user.referralCode}</div>
            </div>
          </div>
        )}
      </main>

      {activeTask && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
            <h3 className="font-bold text-lg">{activeTask.title}</h3>
            <div className="text-3xl font-black text-blue-600">{timerCount}s</div>
            <button onClick={handleClaimReward} disabled={timerCount > 0} className={`w-full py-3 rounded-xl font-bold text-xs cursor-pointer ${timerCount > 0 ? 'bg-slate-200 text-slate-400' : 'bg-emerald-600 text-white'}`}>
              {timerCount > 0 ? 'অপেক্ষা করুন...' : `+{activeTask.reward} পয়েন্ট ক্লেইম করুন`}
            </button>
          </div>
        </div>
      )}

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-3 px-1 z-40">
        <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center text-xs ${activeTab === 'home' ? 'text-blue-600 font-bold' : 'text-slate-500'}`}><Home className="w-5 h-5" />হোম</button>
        <button onClick={() => setActiveTab('earn')} className={`flex flex-col items-center text-xs ${activeTab === 'earn' ? 'text-blue-600 font-bold' : 'text-slate-500'}`}><CheckSquare className="w-5 h-5" />টাস্ক</button>
        <button onClick={() => setActiveTab('spin')} className={`flex flex-col items-center text-xs ${activeTab === 'spin' ? 'text-blue-600 font-bold' : 'text-slate-500'}`}><Sparkles className="w-5 h-5" />স্পিন</button>
        <button onClick={() => setActiveTab('wallet')} className={`flex flex-col items-center text-xs ${activeTab === 'wallet' ? 'text-blue-600 font-bold' : 'text-slate-500'}`}><Wallet className="w-5 h-5" />ওয়ালেট</button>
        <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center text-xs ${activeTab === 'profile' ? 'text-blue-600 font-bold' : 'text-slate-500'}`}><UserIcon className="w-5 h-5" />প্রোফাইল</button>
      </nav>
    </div>
  );
}
