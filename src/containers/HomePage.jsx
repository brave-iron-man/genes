import React, { Component } from "react";
import { history } from "../App";
import { Button, Icon } from "antd";
import { Link } from "react-router-dom";
import { IconFont } from "../components/common/IconFontComponent";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import { handleFetchGet } from "../request/request";
import { storageFn } from "@util/utils";
import $ from "jquery";
import "../style/home";
import {
  HomeBannerCarousel,
  HomeConsult,
} from "../components/common/plotCommon/PlotComponent";

function getOperatingSystem() {
  let userAgent = navigator.userAgent || navigator.vendor || window.opera;

  if (/Windows/.test(userAgent)) {
    return "Windows";
  } else if (/Mac/.test(userAgent)) {
    return "macOS";
  }
  return "Unknown OS";
}

let timer3 = null;

const bottomDistance = 150;
const analyseCarouselEnd = 1930;

class HomePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      productIndex: 0,
      scrollState: true,
      scrollIndex: 0,
      preScrollTop: 0,
      scrollTopDis: 0,
      analyseState: false,

      bannerList: [],
      modulesList: [],
      analysis: {
        productList: [],
      },
      chart: {
        hotList: [],
        latestList: [],
      },
      cloudClassroom: {},
      distributionArr: [],
      footerList: [],
      copyrightTime: "",
    };
    this.isFirstLoading = true;
  }

  carouselRef = React.createRef(null);

  componentDidMount() {
    this.getData();
    this.getStatistics();
    window.addEventListener("scroll", this.scrollChange);
  }

  componentWillUnmount() {
    clearInterval(timer3);
    $(".h-section-part2-analyse ul li").off();
    window.removeEventListener("scroll", this.scrollChange);
  }

  // 鼠标事件
  mouseChange = () => {
    $(".h-section-part2-analyse ul li")
      .on("mouseenter", (e) => {
        clearInterval(timer3);
        let productIndex = $(e.currentTarget).index();

        this.setState({
          productIndex,
        });
      })
      .on("mouseleave", () => {
        this.analyseCarousel();
      });
  };

  // banner跳转
  goModule = (value) => {
    if (
      value == "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=955"
    ) {
      window.open(
        "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=955",
        "_blank"
      );
    } else if (
      value == "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=956"
    ) {
      window.open(
        "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=956",
        "_blank"
      );
    } else if (
      value == "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=968"
    ) {
      window.open(
        "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=968",
        "_blank"
      );
    } else if (value == "https://www.genescloud.cn/openai") {
      window.open("https://www.genescloud.cn/openai", "_blank");
    } else if (
      value == "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=996"
    ) {
      window.open(
        "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=996",
        "_blank"
      );
    } else if (
      value == "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=991"
    ) {
      window.open(
        "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=991",
        "_blank"
      );
    } else if (
      value == "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=995"
    ) {
      window.open(
        "http://www.personalbio.cn/AboutUs_NewsCenterDetail.aspx?id=995",
        "_blank"
      );
    } else if (value == "https://www.genescloud.cn/analysis/overView") {
      window.open("https://www.genescloud.cn/analysis/overView", "_blank");
    } else if (
      value ==
      "http://www.personalbio.cn/Market_TrainingCourseDetail.aspx?id=31"
    ) {
      window.open(
        "http://www.personalbio.cn/Market_TrainingCourseDetail.aspx?id=31",
        "_blank"
      );
    } else if (value == "https://mp.weixin.qq.com/s/nX--tR_Ka_-bxbnFughbDQ") {
      window.open(
        "https://mp.weixin.qq.com/s/nX--tR_Ka_-bxbnFughbDQ",
        "_blank"
      );
    } else if (value == "PSN_Data_Browser") {
      if (getOperatingSystem() == "Windows") {
        window.open(
          "https://genescloud.oss-cn-shanghai.aliyuncs.com/web/disk/%E6%B4%BE%E6%A3%AE%E8%AF%BA%E4%BA%91%E7%9B%98Setup.exe"
        );
      } else if (getOperatingSystem() == "macOS") {
        window.open(
          "https://genescloud.oss-cn-shanghai.aliyuncs.com/web/disk/%E6%B4%BE%E6%A3%AE%E8%AF%BA%E4%BA%91%E7%9B%98Setup.dmg"
        );
      }
    } else if (value == "https://mp.weixin.qq.com/s/yjbAzZVgK3QrkDYzcw4E7Q") {
      window.open(
        "https://mp.weixin.qq.com/s/yjbAzZVgK3QrkDYzcw4E7Q",
        "_blank"
      );
    } else if (value == "https://www.wjx.cn/vm/htbNO7z.aspx#") {
      window.open("https://www.wjx.cn/vm/htbNO7z.aspx#", "_blank");
    } else {
      history.push({
        pathname: value,
      });
    }
  };

  // 获取数据
  getData = () => {
    handleFetchGet(
      `https://gcloud-public.oss-cn-shanghai.aliyuncs.com/HomePage/home.json`
    ).then((res) => {
      let { hotList, latestList, ...other } = res.data.chart;
      let slicesHotList = hotList.slice(0, 4);
      hotList = hotList.concat(slicesHotList);
      let slicesLatestList = latestList.slice(0, 4);
      latestList = latestList.concat(slicesLatestList);
      this.setState(
        {
          bannerList: res.data.bannerList,
          modulesList: res.data.modulesList,
          cloudClassroom: res.data.cloudClassroom,
          footerList: res.data.footerList,
          copyrightTime: res.data.copyrightTime,
          analysis: res.data.analysis,
          chart: {
            ...other,
            hotList,
            latestList,
          },
        },
        () => {
          this.analyseCarousel();
          this.mouseChange();
        }
      );
    });
  };
  // 获取统计数量数据
  getStatistics = () => {
    handleFetchGet(`common/site_info`).then((res) => {
      this.setState({
        distributionArr: res.data,
      });
    });
  };

  // 云分析切换
  clickList = (index) => {
    let { analysis } = this.state;
    analysis.productList.forEach((item, i) => {
      item.checked = i === index;
    });

    this.setState({
      analysis,
      productIndex: index,
    });
  };

  // 云分析轮播
  analyseCarousel = () => {
    let { productIndex, analysis } = this.state;
    clearInterval(timer3);
    timer3 = setInterval(() => {
      if (productIndex >= analysis.productList.length - 1) {
        productIndex = 0;
      } else {
        ++productIndex;
      }
      this.setState({
        productIndex,
      });
    }, 3000);
  };

  // 云图汇跳转
  gochart = (imgUrl) => {
    if (!imgUrl) return;
    let lastSlashIndex = imgUrl.lastIndexOf("/");
    let lastDotIndex = imgUrl.lastIndexOf(".");
    let toolName = imgUrl.slice(lastSlashIndex, lastDotIndex);
    history.push(`chart${toolName}`);
  };

  // 滚动 页面懒加载
  scrollChange = () => {
    // 在页面刷新和重新进入主页时 将滚动条位置还原为0
    if (this.isFirstLoading) {
      this.isFirstLoading = false;
      document.documentElement.scrollTop = 0;
      return;
    }

    let { scrollState, preScrollTop, scrollIndex, analyseState } = this.state;
    let scrollTop = document.documentElement.scrollTop;
    let offsetHeight = document.documentElement.offsetHeight;
    let scrollHeight = document.documentElement.scrollHeight;
    let computeDis = scrollTop + offsetHeight;

    if (
      scrollHeight - offsetHeight - scrollTop <= bottomDistance &&
      preScrollTop < scrollTop
    ) {
      ++scrollIndex;
      this.setState({
        scrollIndex,
        preScrollTop: scrollTop,
      });
    }

    if (analyseState && computeDis < analyseCarouselEnd) {
      analyseState = false;
      this.analyseCarousel();
    } else if (!analyseState && computeDis > analyseCarouselEnd) {
      analyseState = true;
      clearInterval(timer3);
    }

    this.setState({
      analyseState,
      scrollState,
      scrollTopDis: scrollTop,
    });
  };

  // 手动切换轮播
  carouselChange = (type) => {
    this.carouselRef.current[type]();
  };

  render() {
    const {
      productIndex,
      scrollIndex,
      modulesList,
      analysis,
      chart,
      cloudClassroom,
      footerList,
      bannerList,
      copyrightTime,
      distributionArr,
    } = this.state;

    return (
      <div className="home">
        {/* 头部导航栏 */}
        <HeaderNavBar
          type="home"
          width={1400}
          menuVisible={false}
          background="transparent"
        />
        <section className="h-section-part1">
          <HomeBannerCarousel
            bannerList={bannerList}
            ref={this.carouselRef}
            carouselChange={this.carouselChange}
            routeChange={this.goModule}
          />
          <div className="h-modules-box">
            <ul className="h-modules">
              {modulesList.map((item) => (
                <li
                  className="h-modules-item2"
                  key={item.title}
                >
                  <Link
                    to={item.path}
                    target="_blank"
                  >
                    <div>
                      <img
                        src={item.img}
                        style={{ width: 63 }}
                      />
                      <div>
                        <div className="title">{item.title}</div>
                        <div className="txt">{item.synopsis}</div>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="h-section-part2">
          <div className={`${scrollIndex >= 0 ? "" : " hide"}`}>
            {analysis.productList.length ? (
              <React.Fragment>
                <div className="h-section-part2-title">
                  {analysis.mainTitle}
                </div>
                <div className="h-section-part2-subtitle">
                  {analysis.subtitle}
                </div>

                <div className="h-section-part2-analyse">
                  <div className="part2-analyse-top-part">
                    <div className="h-section-part2-analyse-list">
                      <ul>
                        {analysis.productList.map((item, index) => (
                          <li
                            key={index}
                            icon={item.icon}
                            className={
                              productIndex === index ? "checkedActive" : ""
                            }
                          >
                            <span className="part2-icon-style">
                              <IconFont
                                icon={item.icon}
                                style={{ fontSize: 20, fontWeight: "normal" }}
                              />
                            </span>
                            {item.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="section-part2-analyse-details">
                      <div className="analyse-details-left">
                        <div className="section-part2-analyse-advantage">
                          {analysis.productList[productIndex].advantage.title}
                        </div>
                        <ul>
                          {analysis.productList[
                            productIndex
                          ].advantage.details.map((value) => (
                            <li key={value}>{value}</li>
                          ))}
                        </ul>
                        <Link
                          to={analysis.productList[productIndex].path || ""}
                        >
                          <div
                            key="btn"
                            className="analyse-advantage-button"
                          >
                            {analysis.productList[productIndex].button}
                          </div>
                        </Link>
                      </div>
                      <img
                        key="img"
                        src={analysis.productList[productIndex].img}
                      />
                    </div>
                  </div>

                  <Link
                    to="/analysis/overView"
                    className="part2-analyse-list-more"
                  >
                    <span>
                      更多产品分析
                      <span className="more-icon-style">
                        <Icon type="right" />
                      </span>
                    </span>
                  </Link>
                </div>
              </React.Fragment>
            ) : (
              <div className="h-analyse-emptyStates"></div>
            )}
          </div>

          <div className={`${scrollIndex >= 1 ? "" : " hide"}`}>
            <div className="h-section-part2-subtitle">
              {analysis.videoTitle}
            </div>
            <div className="analyse-advantage-show">
              <video
                muted
                loop
                autoPlay
                controls
                src={analysis.video}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              ></video>
            </div>
          </div>
          <div className={`${scrollIndex >= 2 ? "" : " hide"}`}>
            <div className="h-section-part2-title">{chart.mainTitle}</div>
            <div className="h-section-part2-subtitle">{chart.subtitle}</div>
            <div className="h-section-part2-plots">
              <div className="h-section-part2-plots-top">
                <ul>
                  {chart.hotList.map((item, index) => (
                    <li
                      key={index}
                      onClick={() => this.gochart(item.img)}
                    >
                      <img
                        src={item.img}
                        style={{ width: "100%" }}
                      />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="h-section-part2-plots-bottom">
                <ul>
                  {chart.latestList.map((item, index) => (
                    <li
                      key={index}
                      onClick={() => this.gochart(item.img)}
                    >
                      <img
                        src={item.img}
                        style={{ width: "100%" }}
                      />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="part2-plots-shadow-left"></div>
              <div className="part2-plots-shadow-right"></div>
            </div>
            <Link to="/chart/ChartOverview">
              <div className="section-part2-viewmore-button">
                <div>查看更多图表</div>
                <div>
                  <Icon type="right" />
                </div>
              </div>
            </Link>
          </div>
          <div className={`${scrollIndex >= 3 ? "" : " hide"}`}>
            <div className="h-section-part2-title">
              {cloudClassroom.mainTitle}
            </div>
            <div className="h-section-part2-subtitle">
              {cloudClassroom.subtitle}
            </div>
            <div className="h-section-part2-college">
              <video
                muted
                loop
                autoPlay
                controls
                src={cloudClassroom.video}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              ></video>
            </div>
            <Link to="/cloudClassroom">
              <div className="section-part2-viewmore-button">
                <div>查看更多视频</div>
                <div>
                  <Icon type="right" />
                </div>
              </div>
            </Link>
          </div>
        </section>

        <div className={`${scrollIndex >= 4 ? "" : " hide"}`}>
          <section className="h-section-part3">
            <div className="h-section-part3-usedata">
              <ul>
                {distributionArr.map((item) => (
                  <li key={item.title}>
                    <img src={item.img} />
                    <div className="h-section-usedata-box">
                      <div className="h-section-usedata-txt">{item.title}</div>
                      <div className="h-section-usedata-data">
                        <span>{item.num}</span>
                        <span> {item.unit}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="section-part3-user-login">
              <div className="section-part3-login-bg">
                <div className="section-part3-login-txt">
                  基因云免费提供100+款专业小工具，快来开启您的绘图之旅！
                </div>
                <div className={`${storageFn("token") ? "" : "hide"}`}>
                  <Link to="/chart/ChartOverview">
                    <Button className="section-part3-login-button">
                      立即使用
                    </Button>
                  </Link>
                </div>
                <div className={`${storageFn("token") ? "hide" : ""}`}>
                  <Link to="/login">
                    <Button className="section-part3-login-button">
                      立即登录
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className={`${scrollIndex >= 5 ? "" : " hide"}`}>
          <footer className="h-footer-box">
            <div className="h-footer-list">
              <div className="h-footer-content-left">
                {footerList.map((item, index) => (
                  <div key={index}>
                    <div className="h-footer-title">{item.title}</div>
                    <ul>
                      {item.list.map((item) => (
                        <li
                          key={item.title}
                          className={`${
                            item.title === "意见反馈" && !storageFn("token")
                              ? "hide"
                              : ""
                          }`}
                        >
                          <a
                            href={item.path}
                            target="_blank"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="h-footer-content">
                <div className="h-footer-title">联系我们</div>
                <ul>
                  <li>联系电话: 021-80118168</li>
                  {/* <li>联系邮箱:gc_support@personalbio.cn</li> */}
                </ul>
                <div className="h-footer-contact">
                  <div>
                    <div className="h-footer-contact-picture">
                      <img
                        src={require("../image/派森诺基因云公众号.jpg")}
                        style={{
                          width: 75,
                          height: 75,
                        }}
                      />
                    </div>
                    <div className="h-footer-contact-name">基因云公众号</div>
                  </div>
                  <div>
                    <div className="h-footer-contact-picture">
                      <img
                        src={require("../image/psn_code.png")}
                        style={{
                          width: 75,
                          height: 75,
                        }}
                      />
                    </div>
                    <div className="h-footer-contact-name">派森诺生物</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="home-bottom">
              {copyrightTime} 派森诺基因云 版权所有
              <a href="https://beian.miit.gov.cn/#/Integrated/index">
                沪ICP备16045426号-2
              </a>
              <a href="http://www.beian.gov.cn/portal/registerSystemInfo?spm=5176.12825654.7y9jhqsfz.111.3dbd2c4aAmpuAf&aly_as=HZpuohYS">
                <img
                  src={require("./../image/police.png")}
                  style={{
                    width: 20,
                    marginLeft: 30,
                    marginRight: 5,
                    verticalAlign: "sub",
                  }}
                />
                网安备案号: 沪公网安备 31011802003940号
              </a>
            </div>
          </footer>
        </div>

        {/* 联系我们侧边栏 */}
        <HomeConsult consultBox={{ right: 10 }} />
      </div>
    );
  }
}

export default HomePage;
