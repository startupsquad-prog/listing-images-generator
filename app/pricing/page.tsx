'use client'

import { Check } from 'lucide-react'

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Header Banner - Purple to Pink gradient */}
      <div 
        className="w-full px-6 py-4"
        style={{
          background: 'linear-gradient(to right, #9333ea, #ec4899)',
        }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-white text-base md:text-lg font-medium">
            Black Friday IN Gurugram Sale 20% OFF all plans - Code: BF20
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Pricing Card - White with shadow */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Pricing options</h1>

          {/* Pricing Tiers */}
          <div className="space-y-4 mb-8">
            {/* Yearly Plan - Best Value */}
            <div className="relative">
              {/* Best value tag with blue border and red/orange glow effect */}
              <div 
                className="absolute -top-3 -left-2 z-10 bg-white rounded-full px-3 py-1"
                style={{
                  border: '1px solid #6366f1',
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4), 0 4px 12px rgba(251, 146, 60, 0.3), 0 0 0 1px rgba(99, 102, 241, 0.2)',
                  transform: 'rotate(-2deg)',
                }}
              >
                <span className="text-sm text-gray-900 font-normal">Best value</span>
              </div>
              <div 
                className="bg-gray-100 rounded-lg p-6 pt-8"
                style={{
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)',
                }}
              >
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-gray-400 line-through text-lg">$34</span>
                  <span className="text-5xl font-bold text-gray-900">$17</span>
                  <span className="text-xl font-bold text-gray-900">/month</span>
                </div>
                <p className="text-gray-500 text-sm text-center mt-1">Pay yearly</p>
              </div>
            </div>

            {/* Quarterly Plan */}
            <div 
              className="bg-gray-100 rounded-lg p-6"
              style={{
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)',
              }}
            >
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-gray-400 line-through text-lg">$46</span>
                <span className="text-5xl font-bold text-gray-900">$23</span>
                <span className="text-xl font-bold text-gray-900">/month</span>
              </div>
              <p className="text-gray-500 text-sm text-center mt-1">Pay quarterly</p>
            </div>

            {/* Monthly Plan - Highlighted with 50% OFF and gradient border */}
            <div className="relative">
              {/* 50% OFF tag */}
              <div 
                className="absolute -top-3 -right-2 z-10 rounded-lg px-3 py-1"
                style={{
                  background: '#ef4444',
                  boxShadow: '0 2px 4px rgba(239, 68, 68, 0.3)',
                }}
              >
                <span className="text-sm text-white font-bold">50% OFF</span>
              </div>
              {/* Gradient border container */}
              <div 
                className="rounded-lg p-[2px]"
                style={{
                  background: 'linear-gradient(to right, #6366f1, #ec4899)',
                }}
              >
                <div 
                  className="bg-white rounded-lg p-6 pt-8"
                  style={{
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.06)',
                  }}
                >
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-gray-400 line-through text-lg">$78</span>
                    <span className="text-5xl font-bold text-gray-900">$39</span>
                    <span className="text-xl font-bold text-gray-900">/month</span>
                  </div>
                  <p className="text-gray-500 text-sm text-center mt-1">Pay monthly</p>
                </div>
              </div>
            </div>
          </div>

          {/* Buy Now Button - Purple-blue to Orange-red gradient with glow */}
          <button 
            className="w-full text-white font-bold py-4 px-6 text-lg hover:opacity-90 transition-opacity relative"
            style={{
              background: 'linear-gradient(to right, #9333ea, #f97316)',
              borderRadius: '9999px',
              boxShadow: '0 4px 14px rgba(147, 51, 234, 0.39), 0 4px 14px rgba(249, 115, 22, 0.35), 0 8px 20px rgba(0, 0, 0, 0.12)',
            }}
          >
            Buy now for $39/m
          </button>

          {/* Footer Text */}
          <div className="mt-6 space-y-2 text-center">
            <p className="text-gray-500 text-sm">One subscription covers your whole team.</p>
            <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
              <span>Unlimited content included</span>
              <div className="bg-gray-200 rounded p-0.5">
                <Check className="h-3 w-3 text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
