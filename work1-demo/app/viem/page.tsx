'use client';
import { createPublicClient, createWalletClient, custom, http } from 'viem';
import { sepolia } from 'viem/chains';
import { useState } from 'react';
import { formatEther,getAddress, parseAbi, parseAbiItem, parseEther, parseUnits, stringify } from 'viem/utils';

export default function Viem() {
  const defaultAddress = '0x343a7a825e0ccd1636E0B868BBD0E21f986C12D9';
  const defaultAddress2 = '0x98A85c73AaCB7A0FA9467949122FB8439e8BF3b8';
  const defaultContractAddress = '0x58F85dE63FCe9895EdD350537B6b04Beb87A1C69';

  const publicClient = createPublicClient({
    chain: sepolia,
    transport: http(),
  });

  const walletClient = createWalletClient({
    chain: sepolia,
    transport: custom((window as any).ethereum),
  });

  const [balance, setBalance] = useState<string>('');
  const [transactionResult, setTransactionResult] = useState<string>('');
  const [getERC20BalanceResult, setGetERC20BalanceResult] = useState<string>('');
  const [eventLog, setEventLog] = useState<string>('');
  const [transferResult, setTransferResult] = useState<string>('');
  const [isQuerying, setIsQuerying] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isCalling, setIsCalling] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isTransfering, setIsTransfering] = useState<boolean>(false);
  const [queryAddress, setQueryAddress] = useState<string>(defaultAddress);
  const [receiveAddress, setReceiveAddress] = useState<string>(defaultAddress2);
  const [sendAmount, setSendAmount] = useState<string>('0.001');
  const [contractAddress, setContractAddress] = useState<string>(defaultContractAddress);
  const [listenAddress, setListenAddress] = useState<string>(defaultContractAddress);
  const [transferAddress, setTransferAddress] = useState<string>(defaultContractAddress);
  const [transferRecipient, setTransferRecipient] = useState<string>(defaultAddress2);
  const [transferAmount, setTransferAmount] = useState<string>('');

  const handleQueryBalance = () => {
    // 检查地址格式是否正确
    if (!queryAddress.trim()) {
      console.error('请输入有效的地址');
      return;
    }
    try {
      getAddress(queryAddress.trim());
    } catch (error) {
      console.error('地址格式不正确');
      return;
    }

    setIsQuerying(true);
    const address = getAddress(queryAddress.trim());
    // 在这里使用 viem 查询地址余额
    console.log(`查询地址 ${address} 的余额`);
    publicClient.getBalance({ address }).then((balance) => {
      const balanceInEth = formatEther(balance);
      setBalance(balanceInEth);
    }).finally(() => {
      setIsQuerying(false);
    });
  };

  const handleAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQueryAddress(event.target.value);
  };

  const handleReceiveAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setReceiveAddress(event.target.value);
  }

  const handleSendAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSendAmount(event.target.value);
  }

  const handleSendETH = async () => {
    setIsSending(true);
    const [account] = await walletClient.requestAddresses()
    const to = getAddress(receiveAddress.trim());
    const value = parseEther(sendAmount.trim());
    // 在这里使用 viem 发送 ETH
    console.log(`发送 ${sendAmount} ETH 到地址 ${to}`);
    walletClient.sendTransaction({
      account,
      to,
      value,
    }).then((hash) => {
      console.log(`交易已发送，哈希值为 ${hash}`);
      setTransactionResult(hash);
      
    }).finally(()=>{
      setIsSending(false);
    });
  };

  const handleContractAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setContractAddress(event.target.value);
  }

  const getERC20Balance = async() => {
    setIsCalling(true);
    const address = getAddress(contractAddress.trim());
    // 在这里使用 viem 调用 ERC-20 合约的 balanceOf 方法
    console.log(`调用 ERC-20 合约 ${address} 的 balanceOf 方法`);
    const balanceof = await publicClient.readContract({
      address,
      abi: parseAbi([
        "function balanceOf(address owner) view returns (uint256)"
      ]),
      functionName: 'balanceOf',
      args: [address],
    }) as bigint;
    setGetERC20BalanceResult(parseEther(balanceof.toString())+'');
    setIsCalling(false);
  };

  const handleListenAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setListenAddress(event.target.value);
  }

  const [unwatch, setUnwatch] = useState<() => void>(() => () => {});
  const startListen = () => {
    setIsListening(true);
    const address = getAddress(listenAddress.trim());
    // 在这里使用 viem 监听合约的 transfer 事件
    console.log(`开始监听合约 ${address} 的 transfer 事件`);
    const event = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");
    setUnwatch(() => publicClient.watchEvent({
      address,
      event,
      onLogs: (logs) => {
        logs.forEach(log => {
          const logEntry = `Transfer事件 - ${stringify(log, null, 2)}\n`;
          setEventLog(prev => prev + logEntry);
        })
      },
    }));
  }

  const stopListen = () => {
    setIsListening(false);
    unwatch();
    setUnwatch(() => () => {});
    console.log(`停止监听合约 ${listenAddress} 的 transfer 事件`);
  }

  const handleTransferAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTransferAddress(event.target.value);
  }

  const handleTransferRecipientChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTransferRecipient(event.target.value);
  }

  const handleTransferAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTransferAmount(event.target.value);
  }

  const handleTransferERC20 = async () => {
    // 检查地址格式是否正确
    if (!transferAddress.trim() || !transferRecipient.trim()) {
      console.error('请输入有效的地址');
      setTransferResult('请输入有效的地址');
      return;
    }
    try {
      getAddress(transferAddress.trim());
      getAddress(transferRecipient.trim());
    } catch (error) {
      console.error('地址格式不正确');
      setTransferResult('地址格式不正确');
      return;
    }
    // 检查转账数量是否有效
    if (!transferAmount.trim() || isNaN(Number(transferAmount.trim())) || Number(transferAmount.trim()) <= 0) {
      console.error('请输入有效的转账数量');
      setTransferResult('请输入有效的转账数量');
      return;
    }

    setIsTransfering(true);
    const address = getAddress(transferAddress.trim());
    const recipient = getAddress(transferRecipient.trim());
    const [account] = await walletClient.requestAddresses();
    const amount = transferAmount.trim();
    // 在这里使用 viem 实现 ERC-20 token 的转账功能
    console.log(`从合约 ${address} 转账 ${amount} 到地址 ${recipient}`);
    const abi = [
      "function transfer(address to, uint256 value) returns (bool)"
    ];
    const value = parseUnits(amount, 18); // 假设ERC20 token有18位小数
    try {
    const { request } = await publicClient.simulateContract({
      address,
      abi: parseAbi(abi),
      functionName: 'transfer',
      args: [recipient, value],
      account,
      value: 0n,
    })
    console.log(
      '转账请求----',request
    );
    
    const hash = await walletClient.writeContract(request)
    console.log(
      '转账完成，交易的hash：' + hash
    );
    
    setTransferResult('转账成功: ' + hash);
    setIsTransfering(false);
  } catch (error) {
    console.error('转账失败:', error);
    setTransferResult('转账失败');
    setIsTransfering(false);
  }
  }

    return (
    <div className="p-40 flex flex-col flex-1 bg-zinc-50 font-sans dark:bg-black">
        <h1 className="text-3xl font-bold mb-4">Viem</h1>
        <div className="mb-4">
          <h3 className="mb-4">1、查询地址余额</h3>
          <div className="flex">
            <input className="border-gray-500 border mr-2 w-120" type="text" placeholder="请输入地址" value={queryAddress} onChange={handleAddressChange} />
            <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" onClick={handleQueryBalance}>
              {isQuerying ? '查询中...' : '查询余额'}
            </button>
          </div>
          <div className=''>
            当前余额：{balance} {balance ? 'ETH' : ''}
          </div>
        </div>
        <div className="mb-4">
          <h3 className="mb-4">2、发送ETH到另一个地址</h3>
          <div className="flex flex-col">
            <input className="border-gray-500 border mr-2 mb-2 w-120" type="text" placeholder="请输入接收地址" value={receiveAddress} onChange={handleReceiveAddressChange} />
            <input className="border-gray-500 border mr-2 mb-2 w-120" type="text" placeholder="请输入发送数量" value={sendAmount} onChange={handleSendAmountChange} />
            <button className="w-40 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" onClick={handleSendETH}>
              {isSending ? '发送中...' : '发送ETH'}
            </button>
          </div>
          <div className=''>
            交易结果：{transactionResult}
          </div>
        </div>
        <div className='mb-4'>
          <h3 className="mb-4">3、调用一个 ERC-20 合约的 balanceOf 方法</h3>
          <div className="flex flex-col">
            合约地址：<input className="border-gray-500 border mr-2 mb-2 w-120" type="text" placeholder="请输入合约地址" value={contractAddress} onChange={handleContractAddressChange} />
            <button className="w-50 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" onClick={getERC20Balance}>
              {isCalling ? '调用中...' : '调用balanceOf方法'}
            </button>
          </div>
          <div className=''>
            结果：{getERC20BalanceResult}
          </div>
        </div>
        <div className='mb-4'>
          <h3 className="mb-4">4、监听合约的transfer事件</h3>
          <div className="flex flex-col">
            合约地址：
            <input className="border-gray-500 border mr-2 mb-2 w-120" type="text" placeholder="请输入合约地址" value={listenAddress} onChange={handleListenAddressChange} />
            <div className='flex mb-2'>
              <button className="w-50 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:bg-gray-500" onClick={startListen} disabled={isListening}>
                开始监听
              </button>
              <button className="w-50 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded ml-2 disabled:bg-gray-500" onClick={stopListen} disabled={!isListening}>
                停止监听
              </button>
            </div>
            
          </div>
          <textarea 
            readOnly
            className="border-gray-500 border w-120 h-32 p-2"
            value={eventLog}
            placeholder="事件日志将展示在这里..."
          />
        </div>
        <div className='mb-4'>
          <h3 className="mb-4">5、实现ERC20 token的转账功能</h3>
          <div className="flex flex-col">
              合约地址：
            <input className="border-gray-500 border mr-2 mb-2 w-120" type="text" placeholder="请输入合约地址" value={transferAddress} onChange={handleTransferAddressChange} />
            对方地址：
            <input className="border-gray-500 border mr-2 mb-2 w-120" type="text" placeholder="请输入对方地址" value={transferRecipient} onChange={handleTransferRecipientChange} />
            转账数量：
            <input className="border-gray-500 border mr-2 mb-2 w-120" type="text" placeholder="请输入转账数量" value={transferAmount} onChange={handleTransferAmountChange} />
            <button className="w-50 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" onClick={handleTransferERC20}>
              {isTransfering ? '转账中...' : '转账'}
            </button>
          </div>
          <div className=''>
            结果：{transferResult}
          </div>
        </div>
      </div>
    );
}