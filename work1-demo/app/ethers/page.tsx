'use client';
import { ethers } from 'ethers';
import { get } from 'http';
import { useState } from 'react';
const provider = new ethers.JsonRpcProvider('https://eth-sepolia.g.alchemy.com/v2/qKdp3vS81JSH_Z43Q9dXi');
const defaultAddress = '0x343a7a825e0ccd1636E0B868BBD0E21f986C12D9';
const defaultAddress2 = '0x98A85c73AaCB7A0FA9467949122FB8439e8BF3b8';
const defaultContractAddress = '0x58F85dE63FCe9895EdD350537B6b04Beb87A1C69';

export default function Ethers() {
  const [balance, setBalance] = useState<string | null>(null);
  const [isQuerying, setIsQuerying] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isCalling, setIsCalling] = useState<boolean>(false);
  const [queryAddress, setQueryAddress] = useState<string>(defaultAddress);

  const handleQueryBalance = () => {
    setIsQuerying(true);
    const address = queryAddress.trim();
    // 在这里使用 ethers.js 查询地址余额
    console.log(`查询地址 ${address} 的余额`);
    provider.getBalance(address).then((balance) => {
      setBalance(ethers.formatEther(balance));
    }).finally(() => {
      setIsQuerying(false);
    });
  };
  const handleAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setQueryAddress(event.target.value);
  };

  const [receiveAddress, setReceiveAddress] = useState<string>(defaultAddress2);
  const [sendAmount, setSendAmount] = useState<string>('0.001');
  const [transactionResult, setTransactionResult] = useState<string>('');

  const handleReceiveAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setReceiveAddress(event.target.value);
  };
  const handleSendAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSendAmount(event.target.value);
  };

  const handleSendETH = () => {
    // 校验数据的合法性

    if (!ethers.isAddress(receiveAddress)) {
      setTransactionResult('接收地址不合法');
      return;
    }
    if (!sendAmount || parseFloat(sendAmount) <= 0) {
      setTransactionResult('发送数量不合法');
      return;
    }



    // 在这里使用 ethers.js 发送ETH
    const privateKey = "257cf6853d42f44483796190731c5be3bcbc31a06d6cb248f4bc9bc431e98c6a";
    const walletFromPrivateKey = new ethers.Wallet(privateKey, provider);
    // 创建交易对象
    const transaction = {
      to: receiveAddress,
      value: ethers.parseEther(sendAmount),
    };

    // 发送交易
    walletFromPrivateKey.sendTransaction(transaction)
      .then((tx) => {          
        console.log('交易成功:', tx);
        setTransactionResult(`交易成功: ${tx.hash}`);
      })
      .catch((error) => {
        console.error('交易失败:', error);
        setTransactionResult(`交易失败: ${error.message}`);
      }).finally(() => {
        setIsSending(false);
      });
  };

  const [contractAddress, setContractAddress] = useState<string>(defaultContractAddress);
  const handleContractAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setContractAddress(event.target.value);
  };
  const [getERC20BalanceResult, setGetERC20BalanceResult] = useState<string>('');
  const getERC20Balance = async () => {
      setIsCalling(true);
      const abi = [
        "function balanceOf(address owner) view returns (uint256)"
      ];
      const contract = new ethers.Contract(contractAddress, abi, provider);
      const address = await contract.getAddress();
      contract.balanceOf(address).then((balance: any) => {
        setGetERC20BalanceResult(ethers.formatEther(balance));
      }).catch((error: any) => {
        console.error('调用失败:', error);
        setGetERC20BalanceResult(`调用失败: ${error.message}`);
      }).finally(() => {
        setIsCalling(false);
      });
  };

  const [listenAddress, setListenAddress] = useState<string>(defaultContractAddress);
  const handleListenAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setListenAddress(event.target.value);
  };
  const [isListening, setIsListening] = useState<boolean>(false);
  const [eventLog, setEventLog] = useState<string>('');
  let contractForListening: ethers.Contract | null = null;
  const startListen = () => {
    if (!ethers.isAddress(listenAddress)) {
      setEventLog('合约地址不合法');
      return;
    }
    const abi = [
      "event Transfer(address indexed from, address indexed to, uint256 value)"
    ];
    contractForListening = new ethers.Contract(listenAddress, abi, provider);
    contractForListening.on('Transfer', (from, to, value) => {
      const log = `Transfer事件 - from: ${from}, to: ${to}, value: ${ethers.formatEther(value)}\n`;
      setEventLog((prevLog) => prevLog + log);
    });
    setIsListening(true);
  };
  const stopListen = () => {
    if (contractForListening) {
      contractForListening.removeAllListeners('Transfer');
      setIsListening(false);
    }
  };

  const [transferAddress, setTransferAddress] = useState<string>(defaultContractAddress);
  const [transferRecipient, setTransferRecipient] = useState<string>(defaultAddress2);
  const [transferAmount, setTransferAmount] = useState<string>('0.001');
  const [isTransfering, setIsTransfering] = useState<boolean>(false);
  const [transferResult, setTransferResult] = useState<string>('');
  const handleTransferAddressChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTransferAddress(event.target.value);
  }
  const handleTransferRecipientChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTransferRecipient(event.target.value);
  }
  const handleTransferAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTransferAmount(event.target.value);
  }
  const handleTransferERC20 = () => {
    if (!ethers.isAddress(transferAddress)) {
      setTransferResult('合约地址不合法');
      return;
    }
    if (!ethers.isAddress(transferRecipient)) {
      setTransferResult('接收地址不合法');
      return;
    }
    if (!transferAmount || parseFloat(transferAmount) <= 0) {
      setTransferResult('转账数量不合法');
      return;
    }
    setIsTransfering(true);
    const privateKey = "257cf6853d42f44483796190731c5be3bcbc31a06d6cb248f4bc9bc431e98c6a";
    const walletFromPrivateKey = new ethers.Wallet(privateKey, provider);
    const abi = [
      "function transfer(address to, uint256 amount) returns (bool)"
    ];
    const contract = new ethers.Contract(transferAddress, abi, walletFromPrivateKey);
    const parsedAmount = ethers.parseUnits(transferAmount, 18); // 假设ERC20 token有18位小数
    contract.transfer(transferRecipient, parsedAmount, { value:0, gasLimit: 100000 })
      .then((tx: any) => {
        console.log('转账成功:', tx);
        setTransferResult(`转账成功: ${tx.hash}`);
      })
      .catch((error: any) => {
        console.error('转账失败:', error);
        setTransferResult(`转账失败: ${error.message}`);
      }).finally(() => {
        setIsTransfering(false);
      });
  };

  return (
    <div className="p-40 flex flex-col flex-1 bg-zinc-50 font-sans dark:bg-black">
        <h1 className="text-3xl font-bold mb-4">Ethers.js</h1>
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