
import React, { useState, useEffect } from 'react';
import { getOverheadAircraftInfo } from './logic/flightLogic';
import { AircraftInfoCard } from './components/AircraftInfoCard';
import { LoadingSpinner } from './components/LoadingSpinner';

function App() {
  const [speakableOutput, setSpeakableOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAndSetData = async () => {
      setIsLoading(true);
      const result = await getOverheadAircraftInfo();
      setSpeakableOutput(result);
      setIsLoading(false);
    };

    fetchAndSetData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-4 bg-gray-900 text-white font-sans">
      <div className="w-full max-w-md">
        {isLoading && <LoadingSpinner />}
        {!isLoading && speakableOutput && <AircraftInfoCard speakableText={speakableOutput} />}
      </div>
    </main>
  );
}

export default App;
