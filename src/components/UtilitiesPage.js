import React, { useState, useEffect, useCallback } from 'react';
import { 
  Clock, 
  Calendar, 
  Calculator, 
  Timer, 
  AlarmClock, 
  Sun, 
  Moon, 
  Volume2, 
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Settings
} from 'lucide-react';

const UtilitiesPage = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg">
            <Settings className="w-5 h-5 text-white" />
          </div>
          Utility Tools
        </h2>
        <p className="text-slate-600 mb-6">
          A collection of useful tools including clocks, timers, and calculators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Digital Clock */}
        <DigitalClockWidget />
        
        {/* Stopwatch */}
        <StopwatchWidget />
        
        {/* Calculator */}
        <CalculatorWidget />
        
        {/* World Clock */}
        <WorldClockWidget />
      </div>

      {/* Quick Tools Grid */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200/60 p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-600" />
          Quick Time Tools
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <TimeConverter />
          <DateCalculator />
          <AgeCalculator />
          <MeetingTimer />
        </div>
      </div>
    </div>
  );
};

// Digital Clock Component
const DigitalClockWidget = () => {
  const [time, setTime] = useState(new Date());
  const [is24Hour, setIs24Hour] = useState(false);
  const [showSeconds, setShowSeconds] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = useCallback(() => {
    let hours = time.getHours();
    const minutes = time.getMinutes().toString().padStart(2, '0');
    const seconds = time.getSeconds().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';

    if (!is24Hour) {
      hours = hours % 12 || 12;
    }

    const timeString = is24Hour 
      ? `${hours.toString().padStart(2, '0')}:${minutes}${showSeconds ? `:${seconds}` : ''}`
      : `${hours}:${minutes}${showSeconds ? `:${seconds}` : ''} ${ampm}`;

    return timeString;
  }, [time, is24Hour, showSeconds]);

  const dateString = time.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Digital Clock
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setIs24Hour(!is24Hour)}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
              is24Hour ? 'bg-blue-400' : 'bg-blue-400/30 hover:bg-blue-400/50'
            }`}
          >
            {is24Hour ? '24H' : '12H'}
          </button>
          <button
            onClick={() => setShowSeconds(!showSeconds)}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
              showSeconds ? 'bg-blue-400' : 'bg-blue-400/30 hover:bg-blue-400/50'
            }`}
          >
            Sec
          </button>
        </div>
      </div>
      
      <div className="text-center">
        <div className="text-4xl md:text-5xl font-mono font-bold mb-2 tracking-wider">
          {formatTime()}
        </div>
        <div className="text-blue-100 text-sm md:text-base">
          {dateString}
        </div>
      </div>

      <div className="mt-4 flex justify-center gap-4 text-blue-100 text-sm">
        <div className="flex items-center gap-1">
          <Sun className="w-4 h-4" />
          <span>Sunrise: 6:30 AM</span>
        </div>
        <div className="flex items-center gap-1">
          <Moon className="w-4 h-4" />
          <span>Sunset: 6:45 PM</span>
        </div>
      </div>
    </div>
  );
};

// Stopwatch Component
const StopwatchWidget = () => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setTime(prevTime => prevTime + 10);
      }, 10);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const milliseconds = Math.floor((time % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  const handleStartStop = () => {
    setIsRunning(!isRunning);
  };

  const handleLap = () => {
    if (isRunning) {
      setLaps(prevLaps => [formatTime(time), ...prevLaps]);
    }
  };

  const handleReset = () => {
    setTime(0);
    setIsRunning(false);
    setLaps([]);
  };

  return (
    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Timer className="w-5 h-5" />
        Stopwatch
      </h3>
      
      <div className="text-center mb-6">
        <div className="text-4xl md:text-5xl font-mono font-bold mb-4">
          {formatTime(time)}
        </div>
        
        <div className="flex justify-center gap-3">
          <button
            onClick={handleStartStop}
            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
              isRunning 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'bg-green-400 hover:bg-green-500'
            }`}
          >
            {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          
          <button
            onClick={handleLap}
            disabled={!isRunning}
            className="px-6 py-2 bg-green-400 hover:bg-green-500 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Lap
          </button>
          
          <button
            onClick={handleReset}
            className="px-6 py-2 bg-green-400 hover:bg-green-500 rounded-lg font-semibold transition-all"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="max-h-32 overflow-y-auto">
          <div className="text-sm font-semibold mb-2">Laps:</div>
          {laps.map((lap, index) => (
            <div key={index} className="flex justify-between text-green-100 text-sm py-1 border-b border-green-400/30">
              <span>Lap {laps.length - index}</span>
              <span>{lap}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Calculator Component
const CalculatorWidget = () => {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState(null);
  const [operation, setOperation] = useState(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);

  const inputNumber = (num) => {
    if (waitingForNewValue) {
      setDisplay(String(num));
      setWaitingForNewValue(false);
    } else {
      setDisplay(display === '0' ? String(num) : display + num);
    }
  };

  const inputDot = () => {
    if (waitingForNewValue) {
      setDisplay('0.');
      setWaitingForNewValue(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  };

  const clear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForNewValue(false);
  };

  const performOperation = (nextOperation) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const currentValue = previousValue || 0;
      const newValue = calculate(currentValue, inputValue, operation);

      setDisplay(String(newValue));
      setPreviousValue(newValue);
    }

    setWaitingForNewValue(true);
    setOperation(nextOperation);
  };

  const calculate = (firstValue, secondValue, operation) => {
    switch (operation) {
      case '+': return firstValue + secondValue;
      case '-': return firstValue - secondValue;
      case '×': return firstValue * secondValue;
      case '÷': return firstValue / secondValue;
      default: return secondValue;
    }
  };

  const handleEquals = () => {
    const inputValue = parseFloat(display);

    if (previousValue !== null && operation) {
      const newValue = calculate(previousValue, inputValue, operation);
      setDisplay(String(newValue));
      setPreviousValue(null);
      setOperation(null);
      setWaitingForNewValue(true);
    }
  };

  const buttons = [
    ['C', '±', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '=']
  ];

  const handleButtonClick = (value) => {
    switch (value) {
      case 'C':
        clear();
        break;
      case '±':
        setDisplay(String(parseFloat(display) * -1));
        break;
      case '%':
        setDisplay(String(parseFloat(display) / 100));
        break;
      case '=':
        handleEquals();
        break;
      case '+':
      case '-':
      case '×':
      case '÷':
        performOperation(value);
        break;
      case '.':
        inputDot();
        break;
      default:
        if (!isNaN(value)) {
          inputNumber(value);
        }
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Calculator className="w-5 h-5" />
        Calculator
      </h3>
      
      <div className="bg-purple-800 rounded-lg p-4 mb-4">
        <div className="text-right text-2xl font-mono overflow-x-auto">
          {display}
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-2">
        {buttons.flat().map((button, index) => (
          <button
            key={index}
            onClick={() => handleButtonClick(button)}
            className={`p-3 rounded-lg font-semibold transition-all ${
              ['÷', '×', '-', '+', '='].includes(button)
                ? 'bg-purple-400 hover:bg-purple-300'
                : button === 'C'
                ? 'bg-red-400 hover:bg-red-300'
                : 'bg-purple-700 hover:bg-purple-600'
            } ${button === '0' ? 'col-span-2' : ''}`}
          >
            {button}
          </button>
        ))}
      </div>
    </div>
  );
};

// World Clock Component
const WorldClockWidget = () => {
  const [clocks, setClocks] = useState([
    { city: 'New York', timezone: 'America/New_York', time: '' },
    { city: 'London', timezone: 'Europe/London', time: '' },
    { city: 'Tokyo', timezone: 'Asia/Tokyo', time: '' },
    { city: 'Sydney', timezone: 'Australia/Sydney', time: '' }
  ]);

  useEffect(() => {
    const updateClocks = () => {
      setClocks(prevClocks => 
        prevClocks.map(clock => ({
          ...clock,
          time: new Date().toLocaleTimeString('en-US', {
            timeZone: clock.timezone,
            hour12: true,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          })
        }))
      );
    };

    updateClocks();
    const interval = setInterval(updateClocks, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <AlarmClock className="w-5 h-5" />
        World Clock
      </h3>
      
      <div className="space-y-3">
        {clocks.map((clock, index) => (
          <div key={index} className="flex justify-between items-center p-3 bg-orange-400/30 rounded-lg">
            <div>
              <div className="font-semibold">{clock.city}</div>
              <div className="text-orange-100 text-sm">{clock.timezone.replace('_', ' ')}</div>
            </div>
            <div className="text-xl font-mono font-bold">
              {clock.time}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Additional Utility Components
const TimeConverter = () => {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  const totalMinutes = hours * 60 + minutes;
  const decimalHours = (hours + minutes / 60).toFixed(2);

  return (
    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
      <h4 className="font-semibold text-slate-800 mb-3">Time Converter</h4>
      <div className="space-y-2">
        <div>
          <label className="text-sm text-slate-600">Hours</label>
          <input
            type="number"
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="text-sm text-slate-600">Minutes</label>
          <input
            type="number"
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div className="text-sm">
          <div>Total: {totalMinutes} minutes</div>
          <div>Decimal: {decimalHours} hours</div>
        </div>
      </div>
    </div>
  );
};

const DateCalculator = () => {
  const [startDate, setStartDate] = useState('');
  const [days, setDays] = useState(0);
  const [resultDate, setResultDate] = useState('');

  useEffect(() => {
    if (startDate && days) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + Number(days));
      setResultDate(date.toISOString().split('T')[0]);
    }
  }, [startDate, days]);

  return (
    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
      <h4 className="font-semibold text-slate-800 mb-3">Date Calculator</h4>
      <div className="space-y-2">
        <div>
          <label className="text-sm text-slate-600">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="text-sm text-slate-600">Add Days</label>
          <input
            type="number"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          />
        </div>
        {resultDate && (
          <div className="text-sm font-semibold">
            Result: {new Date(resultDate).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
};

const AgeCalculator = () => {
  const [birthDate, setBirthDate] = useState('');
  const [age, setAge] = useState('');

  const calculateAge = () => {
    if (birthDate) {
      const today = new Date();
      const birth = new Date(birthDate);
      let years = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        years--;
      }
      
      setAge(`${years} years old`);
    }
  };

  return (
    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
      <h4 className="font-semibold text-slate-800 mb-3">Age Calculator</h4>
      <div className="space-y-2">
        <div>
          <label className="text-sm text-slate-600">Birth Date</label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <button
          onClick={calculateAge}
          className="w-full bg-indigo-500 text-white py-2 rounded text-sm font-semibold hover:bg-indigo-600 transition-colors"
        >
          Calculate Age
        </button>
        {age && <div className="text-sm font-semibold text-center">{age}</div>}
      </div>
    </div>
  );
};

const MeetingTimer = () => {
  const [costPerHour, setCostPerHour] = useState(100);
  const [meetingTime, setMeetingTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setMeetingTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const cost = ((meetingTime / 3600) * costPerHour).toFixed(2);

  return (
    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
      <h4 className="font-semibold text-slate-800 mb-3">Meeting Cost</h4>
      <div className="space-y-2">
        <div>
          <label className="text-sm text-slate-600">Cost/Hour ($)</label>
          <input
            type="number"
            value={costPerHour}
            onChange={(e) => setCostPerHour(Number(e.target.value))}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div className="text-center">
          <div className="text-2xl font-mono font-bold mb-2">
            {Math.floor(meetingTime / 60)}:{(meetingTime % 60).toString().padStart(2, '0')}
          </div>
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`px-4 py-1 rounded text-sm font-semibold ${
              isRunning ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
            }`}
          >
            {isRunning ? 'Pause' : 'Start'}
          </button>
        </div>
        <div className="text-sm font-semibold text-center">
          Cost: ${cost}
        </div>
      </div>
    </div>
  );
};

export default UtilitiesPage;