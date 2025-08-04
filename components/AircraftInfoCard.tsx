import React from 'react';

// The props have changed to reflect the new purpose of displaying a single text string.
interface AircraftInfoCardProps {
  speakableText: string;
}

/**
 * A display card that presents a single, formatted string of text.
 * This is used to show the final, consolidated output for the user.
 */
export const AircraftInfoCard: React.FC<AircraftInfoCardProps> = ({ speakableText }) => {
  return (
    <div
      aria-live="assertive"
      aria-atomic="true"
      className="w-full max-w-md mx-auto bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-cyan-500 text-center"
    >
        <p className="text-lg md:text-xl font-medium text-white">
            {speakableText}
        </p>
    </div>
  );
};