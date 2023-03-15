import React, { Component } from "react";
import { history } from "../App";
import { Carousel, Popover, Button, Icon } from "antd";
import {
  IconFont,
  IconFontSymbol
} from "../components/common/IconFontComponent";
import { storageFn } from "@util/utils";
import $ from "jquery";
import "../style/home";
import { div } from "echarts-gl";

let timer = null;
let timer2 = null;

const productList = [
  {
    checked: true,
    title: "微生物群落多样性组成谱分析",
    icon: "icon-microorganism"
  },
  {
    checked: false,
    title: "真核有参转录组分析",
    icon: "icon-transcription2"
  },

  {
    checked: false,
    title: "BSA性状定位分析",
    icon: "icon-BSA1"
  },
  { checked: false, title: "单细胞浏览器", icon: "icon-unicellular1" },
  { checked: false, title: "微生物宏基因组分析", icon: "icon-metagenome1" }
];

const distributionArr = [
  {
    title: "云分析作业量",
    num: "200000"
  },
  {
    title: "云图汇作业量",
    num: "200000"
  },
  {
    title: "云学院观看量",
    num: "200000"
  },
  {
    title: "云平台访问量",
    num: "200000"
  }
];

const routeObj = {
  invite: "/invite",
  chart: "/chart/ChartOverview",
  cloudClassroom: "/cloudClassroom",
  analysis: "/analysis/diversityAnalysis",
  transcriptome: "/analysis/transcriptome",
  bsaAnalysis: "/analysis/bsaAnalysis",
  analysis_all: "analysis/overView",
  unicellularAnalysis: "/analysis/unicellularAnalysis",
  metagenome: "/analysis/metagenome",
  feedback: "/backend/mailWrap/feedbackList",
  CorHeatmap: "chart/CorHeatmap",
  SigBoxplot: "chart/SigBoxplot",
  RDA: "chart/RDA",
  HeatMap: "chart/HeatMap",
  BarPlot: "chart/BarPlot"
};

const hotProduct = [
  {
    title: "微生物多样性分析",
    value: "analysis",
    path: "/analysis/diversityAnalysis"
  },
  {
    title: "真核有参转录组分析",
    value: "transcriptome",
    path: "/analysis/transcriptome"
  },
  {
    title: "BSA性状定位",
    value: "bsaAnalysis",
    path: "/analysis/bsaAnalysis"
  },
  {
    title: "单细胞浏览器",
    value: "unicellularAnalysis",
    path: "/analysis/unicellularAnalysis"
  },
  {
    title: "宏基因组分析",
    value: "metagenome",
    path: "/analysis/metagenome"
  }
];

const hotPlot = [
  {
    title: "关联热图",
    value: "CorHeatmap",
    path: "chart/CorHeatmap"
  },
  {
    title: "差异检验箱线图",
    value: "SigBoxplot",
    path: "chart/SigBoxplot"
  },
  {
    title: "RDA冗余分析",
    value: "RDA",
    path: "chart/RDA"
  },
  {
    title: "热图",
    value: "HeatMap",
    path: "chart/HeatMap"
  },
  {
    title: "柱状图",
    value: "BarPlot",
    path: "chart/BarPlot"
  }
];

const aboutUs = [
  {
    title: "使用指南",
    value: "CorHeatmap",
    path: "chart/CorHeatmap"
  },
  {
    title: "意见反馈",
    value: "feedback",
    path: "/backend/mailWrap/feedbackList"
  }
];

const bottomDistance = 150;
const carouselBegin = 1916;
const carouselEnd = 3355;
const returnTop = 700;

let leftLoopCarousel = [1, 2, 3, 4, 5];
let rightLoopCarousel = [5, 4, 3, 2, 1];

class HomePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      checked: 0,
      productList,
      left: 0,
      right: 0,
      leftLoopCarousel,
      rightLoopCarousel,
      scrollState: true,
      scrollIndex: 0,
      preScrollTop: 0,
      scrollTopDis: 0
    };
    this.isFirstLoading = true;
  }
  componentDidMount() {
    $(".h-section-part2-plots-top")
      .on("mouseenter", () => {
        clearInterval(timer);
      })
      .on("mouseleave", () => {
        this.leftLoopCarousel();
      });
    $(".h-section-part2-plots-bottom")
      .on("mouseenter", () => {
        clearInterval(timer2);
      })
      .on("mouseleave", () => {
        this.rightLoopCarousel();
      });

    window.addEventListener("scroll", this.scrollChange);
  }

  componentWillUnmount() {
    clearInterval(timer);
    clearInterval(timer2);
    $(".h-section-part2-plots-top").off();
    $(".h-section-part2-plots-bottom").off();
    window.removeEventListener("scroll", this.scrollChange);
  }

  // 去图表总览
  goChart = (value) => {
    history.push(routeObj[value]);
  };

  //按钮可以显示hover效果
  afterChange = (index) => {
    $(".carousel0, .carousel1,.carousel2").css("z-index", "1");
    $(".carousel" + index).css("z-index", "99");
  };

  clickList = (index) => {
    let { productList } = this.state;
    productList.forEach((item, i) => {
      item.checked = i === index;
    });

    this.setState({
      productList
    });
  };

  leftLoopCarousel = () => {
    let { left, leftLoopCarousel } = this.state;
    clearInterval(timer);
    timer = setInterval(() => {
      left += 1;
      if (left > 354) {
        left = 0;
        let first = leftLoopCarousel.splice(0, 1);
        leftLoopCarousel.push(...first);
      }
      this.setState({
        left,
        leftLoopCarousel
      });
    }, 6);
  };
  rightLoopCarousel = () => {
    let { right, rightLoopCarousel } = this.state;

    clearInterval(timer2);
    timer2 = setInterval(() => {
      right += 1;
      if (right > 354) {
        right = 0;
        let first = rightLoopCarousel.splice(4, 1);
        rightLoopCarousel.unshift(...first);
        console.log(123);
      }
      this.setState({
        right,
        rightLoopCarousel
      });
    }, 6);
  };

  pausedCarousel = () => {};

  // 滚动 页面懒加载
  scrollChange = () => {
    // 在页面刷新和重新进入主页时 将滚动条位置还原为0
    if (this.isFirstLoading) {
      this.isFirstLoading = false;
      document.documentElement.scrollTop = 0;
      return;
    }

    let { scrollState, preScrollTop, scrollIndex } = this.state;
    let scrollTop = document.documentElement.scrollTop;
    let offsetHeight = document.documentElement.offsetHeight;
    let scrollHeight = document.documentElement.scrollHeight;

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

    if (
      scrollState &&
      scrollTop + offsetHeight > carouselBegin &&
      scrollTop + offsetHeight < carouselEnd
    ) {
      this.setState(
        {
          scrollState: false
        },
        () => {
          this.leftLoopCarousel();
          this.rightLoopCarousel();
        }
      );
    } else if (
      scrollTop + offsetHeight < carouselBegin ||
      scrollTop + offsetHeight > carouselEnd
    ) {
      clearInterval(timer);
      clearInterval(timer2);
      this.setState({
        scrollState: true
      });
    }
    this.setState({
      scrollTopDis: scrollTop
    });
  };

  render() {
    const {
      productList,
      left,
      leftLoopCarousel,
      right,
      rightLoopCarousel,
      scrollIndex,
      scrollTopDis
    } = this.state;
    return (
      <div className="home">
        {/* 头部导航栏 */}
        <header className="h-header-box"></header>
        <section className="h-section-part1">
          <div className="h-carousel-box">
            <div className="banner-carousel-left">
              <Icon type="left" className="carousel-left-icon" />
            </div>
            <div className="banner-carousel-right">
              <Icon type="right" className="carousel-right-icon" />
            </div>
            <Carousel
              autoplay
              effect="fade"
              afterChange={this.afterChange}
              className="h-carousel"
            >
              <div className="h-carousel-one carousel4">
                <div className="h-carousel-one-child">
                  <div className="hc-one-left">
                    <div className="hc-one-left-item1">
                      <span>宏基因组</span>
                      <span>分析可视化系统</span>
                    </div>
                    <div className="hc-one-left-item2">
                      <span>自定义创建</span>
                      <span className="hc-highlight-color">基因集</span>与
                      <span className="hc-highlight-color">读长集</span>
                      <span>助力科研大展「宏」图</span>
                    </div>
                    <Button
                      className="hc-one-left-item3"
                      onClick={() => this.goChart("metagenome")}
                    >
                      立即使用
                    </Button>
                  </div>
                  <div className="hc-one-analyze hc-one-analyze-transcriptome">
                    <img
                      src={require("../image/metagenome_rocket.gif")}
                      alt="metagenome_rocket.gif"
                      className="hco-analyze-transcriptome-three"
                      style={{
                        width: 150,
                        right: 160,
                        zIndex: 1,
                        marginTop: -55
                      }}
                    />
                    <img
                      src={require("../image/metagenome_smoke.png")}
                      alt="metagenome_smoke.png"
                      className="hco-analyze-transcriptome-three"
                      style={{
                        width: 95,
                        right: 184,
                        zIndex: 1,
                        marginTop: 34
                      }}
                    />
                    <img
                      src={require("../image/metagenome_bg.png")}
                      alt="metagenome_bg.png"
                      className="hco-analyze-transcriptome-three"
                      style={{ width: 500, marginTop: 30 }}
                    />
                  </div>
                </div>
              </div>
            </Carousel>
          </div>
          <div className="h-modules-box">
            <ul className="h-modules">
              <li
                className="h-modules-item2"
                onClick={() => this.goChart("analysis_all")}
              >
                <div>
                  <img
                    src={require("../image/cloud_analysis.svg")}
                    style={{ width: 63 }}
                  />
                  <div>
                    <div className="title">云分析</div>
                    <div className="txt">
                      更简单的数据分析，让数据信息精彩呈现
                    </div>
                  </div>
                </div>
              </li>

              <li
                className="h-modules-item1"
                onClick={() => this.goChart("chart")}
              >
                <div>
                  <img
                    src={require("../image/cloud_atlas.svg")}
                    style={{ width: 63 }}
                  />
                  <div>
                    <div className="title">云图汇</div>
                    <div className="txt">
                      多样化的绘图服务，让科研成果惊艳世界
                    </div>
                  </div>
                </div>
              </li>

              <li
                className="h-modules-item3"
                onClick={() => this.goChart("cloudClassroom")}
              >
                <div>
                  <img
                    src={require("../image/cloud_college.svg")}
                    style={{ width: 63 }}
                  />
                  {/* <IconFontSymbol
                    icon="icon-cloud_college"
                    style={{ fontSize: 63, margin: 10 }}
                  /> */}
                  <div>
                    <div className="title">云学院</div>
                    <div className="txt">
                      多样化的在线知识，让学识技能更加精进
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </section>
        <section className="h-section-part2">
          <div className={`${scrollIndex >= 0 ? "" : " hide"}`}>
            <div className="h-section-part2-title">云分析</div>
            <div className="h-section-part2-subtitle">
              更简单的数据分析，让数据信息精彩呈现
            </div>
            <div className="h-section-part2-analyse">
              <ul>
                {productList.map((item, index) => (
                  <li
                    key={item.title}
                    icon={item.icon}
                    className={item.checked ? "checkedActive" : ""}
                    onClick={() => this.clickList(index)}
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
                <li onClick={() => this.goChart("analysis_all")}>
                  <span className="part2-icon-style">
                    <IconFont
                      icon="icon-more_products"
                      style={{ fontSize: 20, fontWeight: "normal" }}
                    />
                  </span>
                  更多产品分析 →
                </li>
              </ul>
              <div className="section-part2-analyse-details">123</div>
            </div>
          </div>

          <div className={`${scrollIndex >= 1 ? "" : " hide"}`}>
            <div className="h-section-part2-subtitle">
              对云分析产品优势进行展示
            </div>
            <div className="analyse-advantage-show"></div>
          </div>
          <div className={`${scrollIndex >= 2 ? "" : " hide"}`}>
            <div className="h-section-part2-title">云图汇</div>
            <div className="h-section-part2-subtitle">
              多样化的绘图服务，让科研成果惊艳世界
            </div>
            <div className="h-section-part2-plots">
              <div className="h-section-part2-plots-top">
                <ul style={{ position: "relative", left: -left }}>
                  {leftLoopCarousel.map((item) => (
                    <li key={item} onClick={this.pausedCarousel}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="h-section-part2-plots-bottom">
                <ul
                  style={{
                    display: "flex",
                    justifyContent: "end",
                    position: "relative",
                    right: -right
                  }}
                >
                  {rightLoopCarousel.map((item) => (
                    <li key={item} onClick={this.pausedCarousel}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="part2-plots-shadow-left"></div>
              <div className="part2-plots-shadow-right"></div>
            </div>
            <Button
              className="section-part2-viewmore-button"
              onClick={() => this.goChart("chart")}
            >
              查看更多图表
            </Button>
          </div>
          <div className={`${scrollIndex >= 3 ? "" : " hide"}`}>
            <div className="h-section-part2-title">云学院</div>
            <div className="h-section-part2-subtitle">
              多样化的在线知识，让学识技能更加精进
            </div>
            <div className="h-section-part2-college">
              <video
                muted
                loop
                autoPlay
                controls
                src="https://genescloud.cn/web/video/genescloud/college.mp4"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              ></video>
            </div>

            <Button
              className="section-part2-viewmore-button"
              onClick={() => this.goChart("cloudClassroom")}
            >
              查看更多视频
            </Button>
          </div>
        </section>

        <div className={`${scrollIndex >= 4 ? "" : " hide"}`}>
          <section className="h-section-part3">
            <div className="h-section-part3-usedata">
              <ul>
                {distributionArr.map((item, index) => (
                  <li key={item.title}>
                    <div className="h-section-usedata-box">
                      <div className="h-section-usedata-txt">{item.title}</div>
                      <div className="h-section-usedata-data">
                        <span>{item.num}</span>个
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="section-part3-user-login">
              <div className="section-part3-login-txt">
                基因云免费提供100+款专业小工具，快来开启您的绘图之旅！
              </div>
              <Button
                className="section-part3-login-button"
                onClick={() => this.goChart("chart")}
              >
                立即使用
              </Button>
            </div>
          </section>
        </div>

        <aside className="h-modules-consult">
          <Popover
            placement="left"
            style={{ paddingLeft: 0 }}
            content={
              <ul className="home-modules-consult-phone">
                <li>
                  <div className="icon-phone-box">
                    <IconFont icon="icon-telephone" style={{ fontSize: 22 }} />
                  </div>
                  <div className="consult-phone-box">
                    联系电话
                    <br />
                    4009-202-898
                  </div>
                </li>
                <li>
                  <div className="icon-phone-box">
                    <IconFont icon="icon-mailbox1" style={{ fontSize: 22 }} />
                  </div>
                  <div className="consult-phone-box">
                    联系邮箱
                    <br />
                    gc_support@personalbio.cn
                  </div>
                </li>
              </ul>
            }
          >
            <div className="icon-customer_service-box">
              <IconFont icon="icon-telephone" style={{ fontSize: 22 }} />
            </div>
          </Popover>
          <Popover
            placement="left"
            style={{ height: 234 }}
            content={
              <div>
                <div style={{ textAlign: "center" }}>派森诺基因云</div>
                <img
                  src={require("../image/派森诺基因云公众号.jpg")}
                  style={{
                    width: 90,
                    height: 90,
                    border: "1px solid #e1e1e1",
                    marginTop: 3,
                    padding: 2
                  }}
                />
              </div>
            }
          >
            <div className="icon-customer_service-box">
              <IconFont icon="icon-genes_code" style={{ fontSize: 22 }} />
            </div>
          </Popover>
          <Popover
            placement="left"
            style={{ height: 234 }}
            content="信息反馈与建议"
          >
            <div
              className={`${
                storageFn("token") ? "icon-customer_service-box" : "hide"
              }`}
              onClick={() => this.goChart("feedback")}
            >
              <IconFont icon="icon-feedback" style={{ fontSize: 22 }} />
            </div>
          </Popover>

          <div className={`${scrollTopDis > returnTop ? "" : " hide"}`}>
            <a href="#top">
              <div className="icon-customer_service-top">
                <IconFont icon="icon-back_top" style={{ fontSize: 24 }} />
              </div>
            </a>
          </div>
        </aside>

        <div className={`${scrollIndex >= 5 ? "" : " hide"}`}>
          <footer className="h-footer-box">
            <div className="h-footer-list">
              <div className="h-footer-content">
                <div className="h-footer-title">热门产品</div>
                <ul>
                  {hotProduct.map((item) => (
                    <li
                      key={item.title}
                      onClick={() => this.goChart(item.value)}
                    >
                      {item.title}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="h-footer-content">
                <div className="h-footer-title">热门图表</div>
                <ul>
                  {hotPlot.map((item) => (
                    <li
                      key={item.title}
                      onClick={() => this.goChart(item.value)}
                    >
                      {item.title}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="h-footer-content">
                <div className="h-footer-title">关于我们</div>
                <ul>
                  {aboutUs.map((item) => (
                    <li
                      key={item.title}
                      onClick={() => this.goChart(item.value)}
                    >
                      {item.title}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="h-footer-content">
                <div className="h-footer-title">友情链接</div>
                <ul>
                  <a href="http://www.personalbio.cn/#">
                    <li>派森诺生物</li>
                  </a>
                </ul>
              </div>

              <div className="h-footer-content">
                <div className="h-footer-title">联系我们</div>
                <ul>
                  <li>联系电话:4009-202-898</li>
                  <li>联系邮箱:gc_support@personalbio.cn</li>
                </ul>
                <div className="h-footer-contact">
                  <div>
                    <div className="h-footer-contact-picture">
                      <img
                        src={require("../image/tencent.jpg")}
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
                        src={require("../image/派森诺基因云公众号.jpg")}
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
              2019-{new Date().getFullYear()} 派森诺基因云 版权所有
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
      </div>
    );
  }
}

export default HomePage;
