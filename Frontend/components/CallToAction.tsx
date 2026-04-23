
import React from 'react';
import { PhoneIcon } from './icons/PhoneIcon';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

interface CallToActionProps {
  phoneNumber: string;
  whatsAppNumber: string;
}

export const CallToAction: React.FC<CallToActionProps> = ({ phoneNumber, whatsAppNumber }) => {
  const telLink = `tel:${phoneNumber}`;
  const whatsAppLink = `https://wa.me/${whatsAppNumber}?text=${encodeURIComponent("Hello, I'd like to place an order.")}`;
  
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] z-30">
      <div className="container mx-auto flex items-center justify-around">
        <a
          href={telLink}
          className="flex flex-col sm:flex-row items-center justify-center w-1/2 bg-blue-600 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-700 transition-colors text-center"
        >
          <PhoneIcon className="h-5 w-5 mb-1 sm:mb-0 sm:mr-2" />
          <span>Call to Order</span>
        </a>
        <a
          href={whatsAppLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col sm:flex-row items-center justify-center w-1/2 ml-3 bg-green-500 text-white font-bold py-3 px-4 rounded-md hover:bg-green-600 transition-colors text-center"
        >
          <WhatsAppIcon className="h-5 w-5 mb-1 sm:mb-0 sm:mr-2" />
          <span>WhatsApp Us</span>
        </a>
      </div>
    </div>
  );
};
