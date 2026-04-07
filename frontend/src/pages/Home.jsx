import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Card, Button } from '../components/UI';
import {
  BarChart3,
  Lock,
  Zap,
  Globe,
  Shield,
  TrendingUp,
} from 'lucide-react';

export function HomePage() {
  const { isAuthenticated, user } = useAuth();

  const features = [
    {
      icon: Shield,
      title: 'Immutable Tracking',
      description: 'Every transaction recorded on blockchain for complete transparency',
    },
    {
      icon: Lock,
      title: 'Secure Authentication',
      description: 'JWT tokens and MetaMask wallet integration for secure access',
    },
    {
      icon: Zap,
      title: 'Real-time Monitoring',
      description: 'IoT sensors for temperature and environment tracking',
    },
    {
      icon: Globe,
      title: 'Decentralized Storage',
      description: 'IPFS integration for secure document storage',
    },
    {
      icon: TrendingUp,
      title: 'Analytics Dashboard',
      description: 'Complete insights into supply chain operations',
    },
    {
      icon: BarChart3,
      title: 'Role-based Access',
      description: '6 distinct roles with tailored dashboards and features',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-secondary to-primary">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <BarChart3 className="w-16 h-16 text-accent" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Blockchain Drug Supply Chain
          </h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            Prevent counterfeit drugs with end-to-end traceability using blockchain
            technology, smart contracts, and decentralized storage.
          </p>
          <div className="flex gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Link to="/login">
                  <Button variant="primary" size="lg">
                    Get Started
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="secondary" size="lg">
                    Register Now
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/manufacturer">
                  <Button variant="primary" size="lg">
                    Go to Dashboard
                  </Button>
                </Link>
                <Link to="/verify">
                  <Button variant="secondary" size="lg">
                    Verify Drug
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-white mb-12 text-center">
          Why Choose DrugChain?
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index}>
                <Icon className="w-10 h-10 text-accent mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-400">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Roles Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-white mb-12 text-center">
          System Roles & Dashboards
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { 
              name: 'Supplier', 
              color: 'bg-blue-500', 
              path: '/supplier',
              icon: '📦',
              description: 'Manage raw material supply and inventory'
            },
            { 
              name: 'Manufacturer', 
              color: 'bg-purple-500',
              path: '/manufacturer',
              icon: '🏭',
              description: 'Create and manage drug batches'
            },
            { 
              name: 'Distributor', 
              color: 'bg-orange-500',
              path: '/distributor',
              icon: '🚚',
              description: 'Track drug shipments and deliveries'
            },
            { 
              name: 'Pharmacy', 
              color: 'bg-green-500',
              path: '/pharmacist',
              icon: '💊',
              description: 'Manage pharmacy inventory and sales'
            },
            { 
              name: 'Regulator', 
              color: 'bg-red-500',
              path: '/regulator',
              icon: '⚖️',
              description: 'Monitor compliance and verify authenticity'
            },
            { 
              name: 'Patient', 
              color: 'bg-gray-500',
              path: '/buyer',
              icon: '👤',
              description: 'Verify drug authenticity and history'
            },
          ].map((role) => (
            <Link key={role.name} to={role.path}>
              <Card className="h-full hover:scale-105 transform transition-all duration-300 cursor-pointer hover:shadow-xl hover:shadow-accent/50 hover:bg-slate-700/80">
                <div className={`w-full h-16 rounded-lg mb-4 ${role.color} flex items-center justify-center text-4xl shadow-lg`}>
                  {role.icon}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{role.name}</h3>
                <p className="text-gray-400 text-sm mb-4">
                  {role.description}
                </p>
                <Button variant="secondary" size="sm" className="w-full">
                  Access Dashboard →
                </Button>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-white mb-12 text-center">
          Technology Stack
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Card>
            <h3 className="text-xl font-bold text-accent mb-4">Smart Contract Layer</h3>
            <ul className="text-gray-400 space-y-2">
              <li>• Solidity v0.8.20</li>
              <li>• Hardhat Development</li>
              <li>• Ethereum Sepolia Testnet</li>
              <li>• Role-Based Access Control</li>
            </ul>
          </Card>
          <Card>
            <h3 className="text-xl font-bold text-accent mb-4">Backend API</h3>
            <ul className="text-gray-400 space-y-2">
              <li>• Node.js + Express</li>
              <li>• MongoDB Database</li>
              <li>• JWT Authentication</li>
              <li>• IPFS Integration</li>
            </ul>
          </Card>
          <Card>
            <h3 className="text-xl font-bold text-accent mb-4">Frontend</h3>
            <ul className="text-gray-400 space-y-2">
              <li>• React.js 18</li>
              <li>• Tailwind CSS</li>
              <li>• Ethers.js v5</li>
              <li>• MetaMask Integration</li>
            </ul>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-accent/20 to-accent/10 border border-accent/30 rounded-lg p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Supply Chain?
          </h2>
          <p className="text-gray-400 mb-8">
            Join thousands of organizations ensuring drug authenticity with blockchain
          </p>
          {!isAuthenticated && (
            <Link to="/register">
              <Button variant="primary" size="lg">
                Get Started Today
              </Button>
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 mt-20 py-8 text-center">
        <p className="text-gray-500">
          © 2026 DrugChain. Ensuring authenticity. One block at a time.
        </p>
      </footer>
    </div>
  );
}
