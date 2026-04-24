import React, { useEffect, memo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Dropdown, Menu, Icon } from "antd";
import { IconFont, IconFontSymbol } from "@component/common/IconFontComponent";
import { UserMenuComponent } from "@component/common/plotCommon/PlotComponent";
import SigninModal from "@component/personalCenter/yunbei/SigninModal";
import { handleFetchGet } from "@/request/request";
import {
  clearLocalStorage,
  getLocalStorage,
  setLocalStorage,
  getUrlParam
} from "@util/commonMethod";
import {
  headerRouteList,
  loginRegisterList,
  marginRight5,
  fontSize22
} from "@util/commonData";
import api from "@api/fetch";
import store from "@/redux/store";
import "@style/headerNavBar.less";

const quitRoute = ["/login", "/register"];
const activeRoute = ["/login", "/retrievepassword"];

const HeaderNavBar = memo(props => {
  const { width = 1200 } = props;
  let [background, setBackgroud] = useState(props.background);
  let [menuVisible, setMenuVisible] = useState(
    props.menuVisible === undefined ? true : props.menuVisible
  );

  // 定义签到弹框显隐
  let [signinVisible, setSigninVisible] = useState(false);

  // 设置用户信息
  let [userInfo, setUserInfo] = useState(
    getLocalStorage("user_info", true) || {}
  );

  // 获取用户token
  let [isToken, setisToken] = useState(!!getLocalStorage("token"));

  // 签到弹框显隐事件
  const setSignin = useCallback(() => {
    setSigninVisible(!signinVisible);
  }, [signinVisible]);

  // 滚动事件
  const scrollChange = () => {
    let scrollTop = document.documentElement.scrollTop;
    if (props.type === "home") {
      setMenuVisible(scrollTop >= 450);
    }
    setBackgroud(scrollTop > 0 ? "white" : props.background);
  };

  const goAi = () => {
    window.open("https://www.genescloud.cn/openai", "_blank");
  };

  // 签到回调
  const signinCallback = useCallback(
    user_yunbei => {
      setUserInfo({
        ...userInfo,
        user_yunbei
      });
    },
    [userInfo]
  );

  const getActiveClass = route => {
    let pathname = window.location.pathname;
    if (route === "/login" && activeRoute.indexOf(pathname) !== -1) {
      return "right-before-link--active";
    } else if (route === "/register" && pathname === "/register") {
      return "right-before-link--active";
    }
    return "";
  };

  // 获取用户信息接口
  const getUserInfo = () => {
    handleFetchGet(api.userindex).then(({ data }) => {
      if (data.code === 2000) {
        setUserInfo(data);
        setLocalStorage("user_info", data);
        setLocalStorage("role", data.role);
        setLocalStorage("admin", data.is_admin);
        setLocalStorage("userName", data.username);
      }
    });
  };

  useEffect(() => {
    if (quitRoute.indexOf(window.location.pathname) !== -1) {
      clearLocalStorage();
      setisToken(false);
    }
    if (getLocalStorage("token") && !getLocalStorage("user_info")) {
      getUserInfo();
    }

    if (props.type === "home" || props.type === "school") {
      window.addEventListener("scroll", scrollChange);
    }

    return () => {
      window.removeEventListener("scroll", scrollChange);
    };
  }, []);

  return (
    <div className={`header-nav-bar header-nav-bar--${background}`}>
      <div className="nav-bar-block" style={{ width }}>
        <div className="bar-block-left">
          <Link
            className="block-left-link"
            onClick={() => {
              window.open("/home", "_self");
            }}
          >
            <IconFont icon="icon-logo_white" iconClass="block-left-white" />
          </Link>
          <div
            className={`block-left-module ${
              menuVisible ? " " : " block-left-module--hidden"
            }`}
          >
            {headerRouteList.map(item =>
              item.title == "云图汇" ? (
                <Dropdown
                  overlay={
                    <Menu>
                      <Menu.Item>
                        <a
                          onClick={() => {
                            window.open("/cloudToolProcess/overview", "_self");
                          }}
                        >
                          新版云工具
                          <span
                            style={{
                              background: "#E8F4FF",
                              color: "#1890FF",
                              marginLeft: "5px",
                              display: "inline-block",
                              padding: "0px 4px"
                            }}
                          >
                            beta
                          </span>
                        </a>
                      </Menu.Item>
                      <Menu.Item>
                        <a
                          onClick={() => {
                            window.open("/chart/chartOverview", "_self");
                          }}
                        >
                          旧版云工具
                        </a>
                      </Menu.Item>
                    </Menu>
                  }
                >
                  <span
                    className="left-module-link"
                    style={{ cursor: "pointer" }}
                  >
                    <span>{item.title}</span>
                    <Icon type="down" />
                  </span>
                </Dropdown>
              ) : (
                <Link
                  key={item.route}
                  className="left-module-link"
                  onClick={() => {
                    window.open(item.route, "_blank");
                  }}
                >
                  {item.title}
                </Link>
              )
            )}
          </div>
        </div>
        <div className="bar-block-right">
          {(window.location.pathname == "/login" ||
            window.location.pathname == "/register") && (
            <div style={{ marginRight: "30px", color: "#000000" }}>
              <Dropdown
                overlay={
                  <Menu>
                    <Menu.Item>
                      <Link
                        onClick={() => {
                          window.open(
                            window.location.pathname == "/login"
                              ? "/en/login"
                              : "/en/register",
                            "_self"
                          );
                        }}
                      >
                        EN
                      </Link>
                    </Menu.Item>
                    <Menu.Item>
                      <Link
                        to={
                          window.location.pathname == "/login"
                            ? "/login"
                            : "/register"
                        }
                      >
                        ZH
                      </Link>
                    </Menu.Item>
                  </Menu>
                }
              >
                <div style={{ cursor: "pointer" }}>
                  <img
                    src={require("../../image/translate.png")}
                    style={{ width: "15px", marginRight: "5px" }}
                  />
                  ZH
                  <Icon type="down" />
                </div>
              </Dropdown>
            </div>
          )}

          <div onClick={goAi}>
            {(location.pathname === "/home" ||
              location.pathname === "/cloudClassroom" ||
              location.pathname === "/login" ||
              location.pathname === "/register" ||
              location.pathname === "/retrievepassword") && (
              <IconFontSymbol
                icon="icon-new_paiseek"
                style={{
                  width: "100px",
                  height: "60px",
                  marginRight: 20,
                  cursor: "pointer"
                }}
              />
            )}
            {location.pathname === "/chart/chartOverview" && (
              <IconFontSymbol
                icon="icon-white_pai1"
                style={{
                  width: "100px",
                  height: "60px",
                  marginRight: 20,
                  cursor: "pointer"
                }}
              />
            )}
          </div>
          {isToken ? (
            <div className="block-right-after">
              <Link
                target="_blank"
                to={
                  window.location.pathname.indexOf("analysisProcess") != -1
                    ? `/work/workCenter/SubmitWork?project_id=${
                        getUrlParam("project_id") != undefined
                          ? getUrlParam("project_id")
                          : store.getState().param_data &&
                            store.getState().param_data.project_id
                      }`
                    : window.location.pathname.indexOf(
                        "transcriptomeProcess"
                      ) != -1
                    ? `/work/workCenter/SubmitWork?project_id=${
                        getUrlParam("project_id") != undefined
                          ? getUrlParam("project_id")
                          : store.getState().transcriptome_data &&
                            store.getState().transcriptome_data.project_id
                      }`
                    : window.location.pathname.indexOf("bsaAnalysisProcess") !=
                      -1
                    ? `/work/workCenter/SubmitWork?project_id=${
                        getUrlParam("project_id") != undefined
                          ? getUrlParam("project_id")
                          : store.getState().transcriptome_data &&
                            store.getState().bsaAnalysis_data.project_id
                      }`
                    : "/work/workCenter/WorkList"
                }
                className="right-after-sign"
              >
                {location.pathname === "/home" ||
                location.pathname === "/cloudClassroom" ? (
                  <IconFontSymbol
                    icon="icon-work_order-copy"
                    style={{ marginRight: 5 }}
                  />
                ) : (
                  <IconFontSymbol
                    icon="icon-work_order"
                    style={{ marginRight: 5 }}
                  />
                )}
                问题反馈
              </Link>

              <div className="right-after-sign" onClick={setSignin}>
                <IconFontSymbol
                  icon="icon-sign_in"
                  style={{ ...marginRight5, ...fontSize22 }}
                />
                签到
              </div>

              <Link
                target="_blank"
                to={
                  localStorage.getItem("role") == "support"
                    ? "/project/manage/TecManage"
                    : "/project/list/AnalysisList"
                }
                className="right-after-project"
              >
                <IconFont icon="icon-project" iconClass="after-project-icon" />
                项目中心
              </Link>
              <Dropdown
                placement={
                  background === "black" ? "bottomLeft" : "bottomCenter"
                }
                className="header-nav-bar-dropdown"
                overlay={<UserMenuComponent userInfo={userInfo} />}
              >
                <img
                  alt="头像"
                  src={props.avatar || userInfo.user_avatar}
                  className="right-after-avatar"
                />
              </Dropdown>
            </div>
          ) : (
            <div className="block-right-before">
              {loginRegisterList.map(item => (
                <Link
                  to={item.route}
                  key={item.route}
                  className={`right-before-link ${getActiveClass(item.route)}`}
                >
                  {item.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <SigninModal
        visible={signinVisible}
        handleCancel={setSignin}
        callback={signinCallback}
      />
    </div>
  );
});

export default HeaderNavBar;
