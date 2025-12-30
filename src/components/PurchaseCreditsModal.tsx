import React, { useState, useEffect } from 'react';
import { X, Coins, Check, Sparkles, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCredits } from '../context/CreditContext';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder');

interface Package {
  id: string;
  credits: number;
  price: number;
  priceDisplay: string;
  popular?: boolean;
}

interface PurchaseCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CheckoutForm: React.FC<{ selectedPackage: Package; onSuccess: () => void; onError: (error: string) => void }> = ({
  selectedPackage,
  onSuccess,
  onError
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    try {
      const token = localStorage.getItem('auth:token');
      
      // Create payment intent
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/payment/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          packageType: selectedPackage.id
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create payment intent');
      }

      const { clientSecret } = await response.json();

      // Confirm payment
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error('Card element not found');
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (paymentIntent.status === 'succeeded') {
        // Call backend to confirm payment and add credits
        const confirmResponse = await fetch(`${import.meta.env.VITE_API_URL}/api/payment/confirm-payment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            paymentIntentId: paymentIntent.id
          })
        });

        if (!confirmResponse.ok) {
          throw new Error('Payment confirmed but failed to update credits. Please contact support.');
        }

        const confirmData = await confirmResponse.json();
        if (confirmData.success) {
          onSuccess();
        } else {
          throw new Error(confirmData.message || 'Failed to update credits');
        }
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 bg-gray-50 rounded-lg">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
              invalid: {
                color: '#9e2146',
              },
            },
          }}
        />
      </div>
      
      <motion.button
        type="submit"
        disabled={!stripe || processing}
        className="w-full px-6 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:from-teal-700 hover:to-cyan-700 transition-all duration-300"
        whileHover={{ scale: processing ? 1 : 1.02 }}
        whileTap={{ scale: processing ? 1 : 0.98 }}
      >
        {processing ? (
          <span className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Processing...
          </span>
        ) : (
          `Pay ${selectedPackage.priceDisplay}`
        )}
      </motion.button>
    </form>
  );
};

const PurchaseCreditsModal: React.FC<PurchaseCreditsModalProps> = ({ isOpen, onClose }) => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { refreshCredits } = useCredits();

  useEffect(() => {
    if (isOpen) {
      fetchPackages();
    }
  }, [isOpen]);

  const fetchPackages = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/payment/packages`);
      const data = await response.json();
      setPackages(data.packages);
      
      // Set medium package as default selected
      const mediumPackage = data.packages.find((p: Package) => p.id === 'medium');
      if (mediumPackage) {
        setSelectedPackage(mediumPackage);
      }
    } catch (err) {
      console.error('Failed to fetch packages:', err);
      setError('Failed to load credit packages');
    }
  };

  const handleSuccess = async () => {
    setSuccess(true);
    await refreshCredits();
    setTimeout(() => {
      onClose();
      setSuccess(false);
      setShowCheckout(false);
    }, 2000);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-600 to-cyan-600 p-6 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-all"
            >
              <X size={24} />
            </button>
            <div className="flex items-center">
              <Sparkles size={32} className="mr-3" />
              <div>
                <h2 className="text-3xl font-bold">Purchase Credits</h2>
                <p className="text-teal-100 mt-1">Choose a package to continue using our AI tools</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {success ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="inline-block p-4 bg-green-100 rounded-full mb-4"
                >
                  <Check size={48} className="text-green-600" />
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h3>
                <p className="text-gray-600">Your credits have been added to your account.</p>
              </motion.div>
            ) : showCheckout && selectedPackage ? (
              <div>
                <button
                  onClick={() => setShowCheckout(false)}
                  className="mb-4 text-teal-600 hover:text-teal-700 font-medium"
                >
                  ← Back to packages
                </button>
                
                <div className="mb-6 p-4 bg-teal-50 rounded-lg border border-teal-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{selectedPackage.credits} Credits</h3>
                      <p className="text-gray-600 text-sm">Selected package</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-teal-600">{selectedPackage.priceDisplay}</p>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                    {error}
                  </div>
                )}

                <Elements stripe={stripePromise}>
                  <CheckoutForm
                    selectedPackage={selectedPackage}
                    onSuccess={handleSuccess}
                    onError={handleError}
                  />
                </Elements>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Select a Credit Package</h3>
                  <p className="text-gray-600">Each credit allows you to use one AI tool (PPT Generator, Quiz Creator, Auto Grading, Plagiarism Detection, or Teacher Validation)</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {packages.map((pkg) => (
                    <motion.div
                      key={pkg.id}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`relative p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                        selectedPackage?.id === pkg.id
                          ? 'border-teal-500 bg-teal-50 shadow-lg'
                          : 'border-gray-200 hover:border-teal-300 hover:shadow-md'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {pkg.id === 'medium' && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center">
                            <Zap size={12} className="mr-1" />
                            POPULAR
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <Coins size={24} className="text-teal-600 mr-2" />
                          <span className="text-2xl font-bold text-gray-800">{pkg.credits}</span>
                          <span className="text-gray-600 ml-1">Credits</span>
                        </div>
                        {selectedPackage?.id === pkg.id && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="bg-teal-600 rounded-full p-1"
                          >
                            <Check size={16} className="text-white" />
                          </motion.div>
                        )}
                      </div>
                      
                      <div className="text-3xl font-bold text-teal-600 mb-2">{pkg.priceDisplay}</div>
                      <div className="text-sm text-gray-600">
                        ${(pkg.price / pkg.credits / 100).toFixed(2)} per credit
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.button
                  onClick={() => setShowCheckout(true)}
                  disabled={!selectedPackage}
                  className="w-full px-6 py-4 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:from-teal-700 hover:to-cyan-700 transition-all duration-300 shadow-lg"
                  whileHover={{ scale: selectedPackage ? 1.02 : 1 }}
                  whileTap={{ scale: selectedPackage ? 0.98 : 1 }}
                >
                  Continue to Payment
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PurchaseCreditsModal;
