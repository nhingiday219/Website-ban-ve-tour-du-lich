const Footer = () => {
  return (
    
    <footer className="bg-[#C0C0C0] border-t border-gray-200 mt-10">
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">GoGoTravel</h2>
            <p className="text-sm text-gray-500 mt-1">
              Đồng hành cùng bạn trên mọi hành trình khám phá.
            </p>
          </div>

          <div className="text-sm text-gray-700 space-y-1">
            <p>
              <span className="font-semibold">Địa chỉ:</span> 106 Phù Đổng
            </p>
            <p>
              <span className="font-semibold">Số điện thoại:</span> 0795 506 497
            </p>
            <p>
              <span className="font-semibold">Email:</span>{' '}
              <a
                href="mailto:gogotravel@gmail.com"
                className="text-blue-600 hover:underline"
              >
                gogotravel@gmail.com
              </a>
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-gray-100 pt-4 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} GoGoTravel. Tất cả các quyền được bảo lưu.
        </div>
      </div>
    </footer>
  );
};

export default Footer;


