import React, { Component } from "react";
import { history } from "../App";
import { Button, Tabs, Icon } from "antd";
import { Link } from "react-router-dom";

import { IconFont } from "../components/common/IconFontComponent";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import { handleFetchGet } from "../request/request";
import bannerApi from "@api/common";
import { storageFn } from "@util/utils";
import $ from "jquery";
import "../style/home";
import {
  HomeBannerCarousel,
  HomeConsult
} from "../components/common/plotCommon//PlotComponent";

let timer = null;
let timer2 = null;
let timer3 = null;

const modulesList = [
  {
    title: "云分析",
    synopsis: "更简单的数据分析，让数据信息精彩呈现",
    img: require("../image/cloud_analysis.svg"),
    path: "/analysis/overView"
  },
  {
    title: "云图汇",
    synopsis: "多样化的绘图服务，让科研成果惊艳世界",
    img: require("../image/cloud_atlas.svg"),
    path: "/chart/ChartOverview"
  },
  {
    title: "云学院",
    synopsis: "多样化的在线知识，让学识技能更加精进",
    img: require("../image/cloud_college.svg"),
    path: "/cloudClassroom"
  }
];

const bottomDistance = 150;
const chartCarouselBegin = 1916;
const chattCarouselEnd = 3355;
const analyseCarouselEnd = 1930;

// let leftLoopCarousel = [];
// let rightLoopCarousel = [];

class HomePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      productIndex: 0,
      // left: 0,
      // right: 0,
      // leftLoopCarousel,
      // rightLoopCarousel,
      scrollState: true,
      scrollIndex: 0,
      preScrollTop: 0,
      scrollTopDis: 0,
      analyseState: false,

      analysis: {
        productList: [
          {
            advantage: {
              details: []
            }
          },
          {
            advantage: {
              details: []
            }
          },
          {
            advantage: {
              details: []
            }
          },
          {
            advantage: {
              details: []
            }
          },
          {
            advantage: {
              details: []
            }
          }
        ]
      },
      chart: {
        hotList: [],
        latestList: []
      },
      cloudClassroom: {},
      distributionArr: [],
      footerList: [],
      copyrightTime: ""
    };
    this.isFirstLoading = true;
  }

  carouselRef = React.createRef(null);

  componentDidMount() {
    this.getImageList();
    this.getData();
    this.getStatistics();
    this.mouseChange();
    this.analyseCarousel();
    window.addEventListener("scroll", this.scrollChange);
  }

  componentWillUnmount() {
    // clearInterval(timer);
    // clearInterval(timer2);
    clearInterval(timer3);
    // $(".h-section-part2-plots-top").off();
    // $(".h-section-part2-plots-bottom").off();
    $(".h-section-part2-analyse ul li").off();
    window.removeEventListener("scroll", this.scrollChange);
  }

  // 鼠标事件
  mouseChange = () => {
    // $(".h-section-part2-plots-top")
    //   .on("mouseenter", () => {
    //     clearInterval(timer);
    //   })
    //   .on("mouseleave", () => {
    //     this.leftLoopCarousel();
    //   });
    // $(".h-section-part2-plots-bottom")
    //   .on("mouseenter", () => {
    //     clearInterval(timer2);
    //   })
    //   .on("mouseleave", () => {
    //     this.rightLoopCarousel();
    //   });

    $(".h-section-part2-analyse ul li")
      .on("mouseenter", e => {
        clearInterval(timer3);
        let productIndex = $(e.currentTarget).index();

        this.setState({
          productIndex
        });
      })
      .on("mouseleave", () => {
        this.analyseCarousel();
      });
  };

  // 获取banner
  getImageList = () => {
    handleFetchGet(`${bannerApi.banner}?type=analysis`).then(({ data }) => {
      if (data.code === 2000) {
        console.log(data);
        this.setState({
          bannerList: data.banner_list
        });
      }
    });
  };

  // banner跳转
  goModule = value => {
    history.push({
      pathname: value
    });
  };

  // 获取数据
  getData = () => {
    handleFetchGet(
      `https://gcloud-public.oss-cn-shanghai.aliyuncs.com/HomePage/home.json`
    ).then(res => {
      console.log(res);
      let { hotList, latestList, ...other } = res.data.chart;
      let slicesHotList = hotList.slice(0, 4);
      hotList = hotList.concat(slicesHotList);
      let slicesLatestList = latestList.slice(0, 4);
      latestList = latestList.concat(slicesLatestList);
      this.setState({
        cloudClassroom: res.data.cloudClassroom,
        footerList: res.data.footerList,
        copyrightTime: res.data.copyrightTime,
        analysis: res.data.analysis,
        chart: {
          ...other,
          hotList,
          latestList
        }
      });
    });
  };
  // 获取统计数量数据
  getStatistics = () => {
    handleFetchGet(`common/site_info`).then(res => {
      console.log(res.data);
      this.setState({
        distributionArr: res.data
      });
    });
  };

  // 云分析切换
  clickList = index => {
    let { analysis } = this.state;
    analysis.productList.forEach((item, i) => {
      item.checked = i === index;
    });

    this.setState({
      analysis,
      productIndex: index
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
        productIndex
      });
    }, 3000);
  };

  // 云图汇轮播
  // leftLoopCarousel = () => {
  // let { left, chart } = this.state;
  // clearInterval(timer);
  // timer = setInterval(() => {
  //   left += 1;
  //   if (left > 354) {
  //     left = 0;
  //     let first = chart.hotList.splice(0, 1);
  //     chart.hotList.push(...first);
  //   }
  //   this.setState({
  //     left,
  //     chart
  //   });
  // }, 6);
  // };
  // rightLoopCarousel = () => {
  // let { right, chart } = this.state;
  // clearInterval(timer2);
  // timer2 = setInterval(() => {
  //   right += 1;
  //   if (right > 354) {
  //     right = 0;
  //     let first = chart.latestList.splice(4, 1);
  //     chart.latestList.unshift(...first);
  //   }
  //   this.setState({
  //     right,
  //     chart
  //   });
  // }, 6);
  // };

  // 云图汇跳转
  gochart = imgUrl => {
    if (!imgUrl) return;
    console.log(imgUrl);
    let lastSlashIndex = imgUrl.lastIndexOf("/");
    let lastDotIndex = imgUrl.lastIndexOf(".");
    let toolName = imgUrl.slice(lastSlashIndex, lastDotIndex);
    console.log(toolName);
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

    // preScrollTop < scrollTop 防止渲染出的下面的部分 再返回上面部分时再次渲染
    if (
      scrollHeight - offsetHeight - scrollTop <= bottomDistance &&
      preScrollTop < scrollTop
    ) {
      ++scrollIndex;
      this.setState({
        scrollIndex,
        preScrollTop: scrollTop
      });
    }

    if (analyseState && computeDis < analyseCarouselEnd) {
      analyseState = false;
      this.analyseCarousel();
    } else if (!analyseState && computeDis > analyseCarouselEnd) {
      analyseState = true;
      clearInterval(timer3);
    }

    // if (
    //   scrollState &&
    //   computeDis > chartCarouselBegin &&
    //   computeDis < chattCarouselEnd
    // ) {
    //   scrollState = false;
    //   this.leftLoopCarousel();
    //   this.rightLoopCarousel();
    // } else if (
    //   !scrollState &&
    //   (computeDis < chartCarouselBegin || computeDis > chattCarouselEnd)
    // ) {
    //   scrollState = true;
    //   clearInterval(timer);
    //   clearInterval(timer2);
    // }

    this.setState({
      analyseState,
      scrollState,
      scrollTopDis: scrollTop
    });
  };

  // 手动切换轮播
  carouselChange = type => {
    this.carouselRef.current[type]();
  };

  render() {
    const {
      productIndex,
      left,
      right,
      scrollIndex,
      analysis,
      chart,
      cloudClassroom,
      footerList,
      bannerList,
      copyrightTime,
      distributionArr
    } = this.state;

    return (
      <div className="home">
        {/* 头部导航栏 */}
        <HeaderNavBar
          type="home"
          width={1400}
          menuVisible={false}
          background="transparentblue"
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
              {modulesList.map(item => (
                <li className="h-modules-item2" key={item.title}>
                  <Link to={item.path}>
                    <div>
                      <img src={item.img} style={{ width: 63 }} />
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
            <div className="h-section-part2-title">{analysis.mainTitle}</div>
            <div className="h-section-part2-subtitle">{analysis.subtitle}</div>
            <div className="h-section-part2-analyse">
              <div className="h-section-part2-analyse-list">
                <ul>
                  {analysis.productList.map((item, index) => (
                    <li
                      key={index}
                      icon={item.icon}
                      className={productIndex === index ? "checkedActive" : ""}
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
                <Link
                  to="/analysis/overView"
                  className="part2-analyse-list-more"
                >
                  <span className="part2-icon-style">
                    <IconFont
                      icon="icon-more_products"
                      style={{ fontSize: 20, fontWeight: "normal" }}
                    />
                  </span>
                  {analysis.moreProduct}
                </Link>
              </div>

              <div className="section-part2-analyse-details">
                <div className="analyse-details-left">
                  <div className="section-part2-analyse-advantage">
                    {analysis.productList[productIndex].advantage.title}
                  </div>
                  <ul>
                    {analysis.productList[productIndex].advantage.details.map(
                      value => (
                        <li key={value}>{value}</li>
                      )
                    )}
                  </ul>
                  <Link to={analysis.productList[productIndex].path || ""}>
                    <div key="btn" className="analyse-advantage-button">
                      {analysis.productList[productIndex].button}
                    </div>
                  </Link>
                </div>
                <img key="img" src={analysis.productList[productIndex].img} />
              </div>
            </div>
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
                    <li key={index} onClick={() => this.gochart(item.img)}>
                      <img src={item.img} style={{ width: "100%" }} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="h-section-part2-plots-bottom">
                <ul>
                  {chart.latestList.map((item, index) => (
                    <li key={index} onClick={() => this.gochart(item.img)}>
                      <img src={item.img} style={{ width: "100%" }} />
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
                {distributionArr.map(item => (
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
                      {item.list.map(item => (
                        <li
                          key={item.title}
                          className={`${
                            item.title === "意见反馈" && !storageFn("token")
                              ? "hide"
                              : ""
                          }`}
                        >
                          <a href={item.path} target="_blank">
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
                  <li>联系电话:4009-202-898</li>
                  {/* <li>联系邮箱:gc_support@personalbio.cn</li> */}
                </ul>
                <div className="h-footer-contact">
                  <div>
                    <div className="h-footer-contact-picture">
                      <img
                        src={require("../image/派森诺基因云公众号.jpg")}
                        style={{
                          width: 75,
                          height: 75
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
                          height: 75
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
                    verticalAlign: "sub"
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
