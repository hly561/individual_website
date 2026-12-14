import { Mail, Phone } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="col-span-1">
            <h3 className="text-2xl font-bold text-white mb-4">胡乐怡</h3>
            <p className="text-gray-400 mb-4">
              FDE（前沿部署工程师） | 把前沿 AI 能力部署到真实业务场景
            </p>
            <p className="text-gray-500 text-sm">
              致力于让 AI 技术在真实业务中产生可验证的价值
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-span-1">
            <h4 className="text-lg font-semibold mb-4">快速导航</h4>
            <ul className="space-y-2">
              <li>
                <a href="#home" className="text-gray-400 hover:text-white transition-colors">
                  首页
                </a>
              </li>
              <li>
                <a href="#about" className="text-gray-400 hover:text-white transition-colors">
                  关于我
                </a>
              </li>
              <li>
                <a href="#projects" className="text-gray-400 hover:text-white transition-colors">
                  项目展示
                </a>
              </li>
              <li>
                <a href="#experience" className="text-gray-400 hover:text-white transition-colors">
                  经历荣誉
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="col-span-1">
            <h4 className="text-lg font-semibold mb-4">联系方式</h4>
            <div className="space-y-3">
              <a 
                href="mailto:1603452872@qq.com" 
                className="flex items-center text-gray-400 hover:text-white transition-colors"
              >
                <Mail className="h-5 w-5 mr-3" />
                1603452872@qq.com
              </a>
              <a 
                href="tel:+8613957111213" 
                className="flex items-center text-gray-400 hover:text-white transition-colors"
              >
                <Phone className="h-5 w-5 mr-3" />
                13957111213
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © {currentYear} 胡乐怡. 保留所有权利.
          </p>
        </div>
      </div>
    </footer>
  );
}
