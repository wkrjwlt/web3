'use client';
import {
  createConfig,
  http,
  WagmiProvider,
  useBalance,
  useReadContract,
  useWriteContract,
  useSendTransaction,
  useWatchContractEvent,
} from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { sepolia } from 'wagmi/chains'
import { useState, useRef, useEffect } from 'react';
import { formatEther, parseEther, getAddress, isAddress } from 'viem';
import { erc20Abi } from 'viem'

// 合法校验和地址
const defaultAddress = getAddress('0x343a7a825e0ccd1636E0B868BBD0E21f986C12D9');
const defaultAddress2 = getAddress('0x98A85c73AaCB7A0FA9467949122FB8439e8BF3b8');
const defaultContractAddress = getAddress('0x58F85dE63FCe9895EdD350537B6b04Beb87A1C69');

const queryClient = new QueryClient()
const config = createConfig({
  chains: [sepolia],
  transports: { [sepolia.id]: http('https://eth-sepolia.g.alchemy.com/v2/qKdp3vS81JSH_Z43Q9dXi') },
})

// ==========================================
// 1. 查询 ETH 余额（修复 undefined）
// ==========================================
function BalanceChecker() {
  const [queryAddress, setQueryAddress] = useState(defaultAddress);
  const { data: nativeBalance, isLoading, refetch } = useBalance({
    address: queryAddress,
    chainId: sepolia.id
  });

  const handleChange = (e) => {
    const val = e.target.value;
    if (isAddress(val)) setQueryAddress(getAddress(val));
    else setQueryAddress(val);
  };

  return (
    <div className="mb-6">
      <h3 className="mb-4 text-lg font-medium">1、查询 ETH 余额</h3>
      <div className="flex items-center">
        <input className="border border-gray-500 mr-2 w-[480px] p-2" value={queryAddress} onChange={handleChange} />
        <button className="bg-blue-500 text-white py-2 px-4 rounded" onClick={() => refetch()} disabled={isLoading}>
          {isLoading ? '查询中...' : '查询余额'}
        </button>
      </div>
      <div className="mt-2">余额：{ nativeBalance ? formatEther(nativeBalance?.value) : '0'} ETH</div>
    </div>
  )
}

// ==========================================
// 2. 发送 ETH
// ==========================================
// 2. 发送 ETH（修复废弃警告）
function SendEth() {
  const [to, setTo] = useState(defaultAddress2);
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState('');
  const [isPending,setIsPending] = useState(false)
  const sendTransaction = useSendTransaction()

  const handleSend = () => {
  if (!isAddress(to)){
    setResult('地址无效')
    return
  }
  if(!amount){
    setResult('数量无效')
    return
  }
  setIsPending(true);
  sendTransaction.mutate({
    to: getAddress(to),
    value: parseEther(amount),
    chainId: sepolia.id,
  }, {
    onSuccess: (hash) => setResult(`成功：${hash}`),
    onError: (err) => setResult(`失败：${err.message}`),
    onSettled:()=>setIsPending(false)
  });
};

  // 下方 JSX 保持不变
  return (
    <div className="mb-6">
      <h3 className="mb-4 text-lg font-medium">2、发送 ETH</h3>
      <div className="flex flex-col gap-2">
        <input className="border w-[480px] p-2" value={to} onChange={(e) => setTo(e.target.value)} placeholder="接收地址" />
        <input className="border w-[480px] p-2" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="金额" />
        <button className="w-40 bg-blue-500 text-white py-2 px-4 rounded" onClick={handleSend} disabled={isPending}>
          {isPending ? '发送中...' : '发送 ETH'}
        </button>
      </div>
      <div>结果：{result}</div>
    </div>
  )
}

// ==========================================
// 3. 查询 ERC20 余额
// ==========================================
function Erc20Balance() {
  const [contractAddr, setContractAddr] = useState(defaultContractAddress);
  const [userAddr, setUserAddr] = useState(defaultAddress);

  const { data, isLoading, refetch } = useReadContract({
    address: contractAddr,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [userAddr],
    chainId: sepolia.id,
  });

  return (
    <div className="mb-6">
      <h3 className="mb-4 text-lg font-medium">3、查询 ERC20 余额</h3>
      <div className="flex flex-col gap-2">
        <input className="border w-[480px] p-2" value={contractAddr} onChange={(e) => setContractAddr(getAddress(e.target.value))} />
        <input className="border w-[480px] p-2" value={userAddr} onChange={(e) => setUserAddr(getAddress(e.target.value))} />
        <button className="w-40 bg-blue-500 text-white py-2 px-4 rounded" onClick={() => refetch()} disabled={isLoading}>
          {isLoading ? '查询中...' : '查询'}
        </button>
      </div>
      <div>余额：{data ? formatEther(data) : '0'} Token</div>
    </div>
  )
}

// ==========================================
// 4. 监听事件
// ==========================================
// ==========================================
// 4. 监听合约 Transfer 事件（可开始/停止 ✅ 标准写法）
// ==========================================
function ContractEventListener() {
  const [contractAddr, setContractAddr] = useState(defaultContractAddress);
  const [eventsLog, setEventsLog] = useState('');
  const [isListening, setIsListening] = useState(true);
  const logCache = useRef('');

  // 开始监听

    useWatchContractEvent({
      address: getAddress(contractAddr),
      abi: erc20Abi,
      eventName: 'Transfer',
      poll:true,
      batch:true,
      strict:false,
      onLogs: (logs) => {
        console.log(
          '收到新log',logs
        );
        
        logs.forEach((log) => {
          const { from, to, value } = log.args || {};
          const tokenValue = value ? formatEther(value) : '0';
          const logItem = `[${new Date().toLocaleString()}]\nFrom: ${from}\nTo: ${to}\nValue: ${tokenValue}\n`;
          logCache.current += logItem;
          setEventsLog(logCache.current);
        });
      },
      onError: (error) => {
        console.error('❌ 监听出错:', error);
      },
    });
  return (
    <div className="mb-6">
      <h3 className="mb-4 text-lg font-medium">4、监听 Transfer 事件（可启停）</h3>
      <div className="flex flex-col gap-2">
        <input
          className="border w-[480px] p-2"
          value={contractAddr}
          onChange={(e) => setContractAddr(e.target.value)}
          placeholder="待监听合约地址"
          readOnly
        />
        <div className="flex gap-2">
          <button
            className="bg-blue-500 text-white py-2 px-4 rounded disabled:bg-gray-400"
            disabled={isListening}
          >
            {isListening?'监听中...':'开始监听'}
          </button>
        </div>
      </div>
      <textarea
        className="border w-[480px] h-32 p-2 mt-2"
        value={eventsLog}
        readOnly
        placeholder="链上 Transfer 事件日志..."
      />
    </div>
  );
}

// ==========================================
// 5. ERC20 转账（✅ 最新标准：writeContractAsync）
// ==========================================
function Erc20Transfer() {
  const [contractAddr, setContractAddr] = useState(defaultContractAddress);
  const [to, setTo] = useState(defaultAddress2);
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState('');
  const [isPending, setIsPending] = useState(false)

  // ✅  Wagmi 3.x 最新标准（无废弃警告）
  const writeContract = useWriteContract();

  const handleTransfer = async () => {
    if (!isAddress(to)){
      setResult('地址无效')
      return
    }
    if(!amount){
      setResult('数量无效')
      return
    }
    setIsPending(true);
    writeContract.mutate({
      address: getAddress(contractAddr),
      abi: erc20Abi,
      functionName: 'transfer',
      args: [getAddress(to), parseEther(amount)],
      chainId: sepolia.id
    }, {
      onSuccess: (hash) => setResult(`成功：${hash}`),
      onError: (err) => setResult(`失败：${err.message}`),
      onSettled:()=>setIsPending(false)
    });
  };

  return (
    <div className="mb-6">
      <h3 className="mb-4 text-lg font-medium">5、ERC20 转账</h3>
      <div className="flex flex-col gap-2">
        <input className="border w-[480px] p-2" value={contractAddr} onChange={(e) => setContractAddr(e.target.value)} placeholder="合约地址" />
        <input className="border w-[480px] p-2" value={to} onChange={(e) => setTo(e.target.value)} placeholder="接收地址" />
        <input className="border w-[480px] p-2" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="数量" />
        <button className="w-40 bg-blue-500 text-white py-2 px-4 rounded" onClick={handleTransfer} disabled={isPending}>
          {isPending ? '转账中...' : '转账'}
        </button>
      </div>
      <div>结果：{result}</div>
    </div>
  )
}

// ==========================================
// 主组件
// ==========================================
function WagmiDemo() {
  return (
    <div className="p-10 bg-zinc-50">
      <h1 className="text-3xl font-bold mb-8">Wagmi）</h1>
      <BalanceChecker />
      <SendEth />
      <Erc20Balance />
      <ContractEventListener />
      <Erc20Transfer />
    </div>
  )
}

export default function WagmiPage() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <WagmiDemo />
      </QueryClientProvider>
    </WagmiProvider>
  )
}