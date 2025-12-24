import React from "react";
import "./Header.css";


const Header = () => {
  return (
    <header className="pc-header">
      <div className="header-wrapper flex max-sm:px-[15px] px-[25px] grow">
        {/* [Mobile Media Block] start */}
        <div className="me-auto pc-mob-drp">
          <ul className="inline-flex *:min-h-header-height *:inline-flex *:items-center">
            {/* ======= Menu collapse Icon ===== */}
            <li className="pc-h-item pc-sidebar-collapse max-lg:hidden lg:inline-flex">
              <a href="#" className="pc-head-link ltr:!ml-0 rtl:!mr-0" id="sidebar-hide">
                <i data-feather="menu"></i>
              </a>
            </li>
            <li className="pc-h-item pc-sidebar-popup lg:hidden">
              <a href="#" className="pc-head-link ltr:!ml-0 rtl:!mr-0" id="mobile-collapse">
                <i data-feather="menu"></i>
              </a>
            </li>
            <li className="dropdown pc-h-item">
              <a
                className="pc-head-link dropdown-toggle me-0"
                data-pc-toggle="dropdown"
                href="#"
                role="button"
                aria-haspopup="false"
                aria-expanded="false"
              >
                <i data-feather="search"></i>
              </a>
              <div className="dropdown-menu pc-h-dropdown drp-search">
                <form className="px-2 py-1">
                  <input
                    type="search"
                    className="form-control !border-0 !shadow-none"
                    placeholder="Search here. . ."
                  />
                </form>
              </div>
            </li>
          </ul>
        </div>
        {/* [Mobile Media Block end] */}

        <div className="ms-auto">
          <ul className="inline-flex *:min-h-header-height *:inline-flex *:items-center">
            {/* Theme Toggle */}
            <li className="dropdown pc-h-item">
              <a
                className="pc-head-link dropdown-toggle me-0"
                data-pc-toggle="dropdown"
                href="#"
                role="button"
                aria-haspopup="false"
                aria-expanded="false"
              >
                <i data-feather="sun"></i>
              </a>
              <div className="dropdown-menu dropdown-menu-end pc-h-dropdown">
                <a href="#!" className="dropdown-item">
                  <i data-feather="moon"></i>
                  <span>Dark</span>
                </a>
                <a href="#!" className="dropdown-item">
                  <i data-feather="sun"></i>
                  <span>Light</span>
                </a>
                <a href="#!" className="dropdown-item">
                  <i data-feather="settings"></i>
                  <span>Default</span>
                </a>
              </div>
            </li>

            {/* Settings Menu */}
            <li className="dropdown pc-h-item">
              <a
                className="pc-head-link dropdown-toggle me-0"
                data-pc-toggle="dropdown"
                href="#"
                role="button"
                aria-haspopup="false"
                aria-expanded="false"
              >
                <i data-feather="settings"></i>
              </a>
              <div className="dropdown-menu dropdown-menu-end pc-h-dropdown">
                <a href="#!" className="dropdown-item">
                  <i className="ti ti-user"></i>
                  <span>My Account</span>
                </a>
                <a href="#!" className="dropdown-item">
                  <i className="ti ti-settings"></i>
                  <span>Settings</span>
                </a>
                <a href="#!" className="dropdown-item">
                  <i className="ti ti-headset"></i>
                  <span>Support</span>
                </a>
                <a href="#!" className="dropdown-item">
                  <i className="ti ti-lock"></i>
                  <span>Lock Screen</span>
                </a>
                <a href="#!" className="dropdown-item">
                  <i className="ti ti-power"></i>
                  <span>Logout</span>
                </a>
              </div>
            </li>

            {/* Notification Dropdown */}
            <li className="dropdown pc-h-item">
              <a
                className="pc-head-link dropdown-toggle me-0"
                data-pc-toggle="dropdown"
                href="#"
                role="button"
                aria-haspopup="false"
                aria-expanded="false"
              >
                <i data-feather="bell"></i>
                <span className="badge bg-success-500 text-white rounded-full z-10 absolute right-0 top-0">3</span>
              </a>

              {/* Example notification items */}
              <div className="dropdown-menu dropdown-notification dropdown-menu-end pc-h-dropdown p-2">
                <div className="dropdown-header flex items-center justify-between py-4 px-5">
                  <h5 className="m-0">Notifications</h5>
                  <a href="#!" className="btn btn-link btn-sm">
                    Mark all read
                  </a>
                </div>
              </div>
            </li>

            {/* User Profile */}
            <li className="dropdown pc-h-item header-user-profile">
              <a
                className="pc-head-link dropdown-toggle arrow-none me-0"
                data-pc-toggle="dropdown"
                href="#"
                role="button"
                aria-haspopup="false"
                data-pc-auto-close="outside"
                aria-expanded="false"
              >
                <i data-feather="user"></i>
              </a>
              <div className="dropdown-menu dropdown-user-profile dropdown-menu-end pc-h-dropdown p-2 overflow-hidden">
                <div className="dropdown-header flex items-center justify-between py-4 px-5 bg-primary-500">
                  <div className="flex mb-1 items-center">
                    <div className="shrink-0">
                      <img
                        src="../assets/images/user/avatar-2.jpg"
                        alt="user-image"
                        className="w-10 rounded-full"
                      />
                    </div>
                    <div className="grow ms-3">
                      <h6 className="mb-1 text-white">Carson Darrin 🖖</h6>
                      <span className="text-white">carson.darrin@company.io</span>
                    </div>
                  </div>
                </div>
                <div className="dropdown-body py-4 px-5">
                  <a href="#" className="dropdown-item">
                    <span>Settings</span>
                  </a>
                  <a href="#" className="dropdown-item">
                    <span>Share</span>
                  </a>
                  <a href="#" className="dropdown-item">
                    <span>Change Password</span>
                  </a>
                  <div className="grid my-3">
                    <button className="btn btn-primary flex items-center justify-center">
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
};

export default Header;
