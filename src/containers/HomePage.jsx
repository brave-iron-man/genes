import React, { Component } from "react";
import { history } from "../App";
import { Carousel, Popover, Icon, Modal, Button } from "antd";
import {
  IconFont,
  IconFontSymbol
} from "../components/common/IconFontComponent";
import HomeNav from "../components/home/HomeNav";
import { homeScreen } from "../utils/utils";
import $ from "jquery";
import "../style/home";
import { sort } from "d3";
const new_project = require("../image/new-project.png");

let timer = null;
let timer2 = null;

const productList = [
  {
    checked: true,
    title: "微生物群落多样性组成谱分析"
  },
  {
    checked: false,
    title: "真核有参转录组分析"
  },

  {
    checked: false,
    title: "BSA性状定位分析"
  },
  { checked: false, title: "单细胞浏览器" },
  { checked: false, title: "微生物宏基因组分析" }
  // { checked: false, title: "更多产品分析 →" }
];

const distributionArr = [
  {
    title: "云分析作业量",
    num: "200000"
  }
];

const consultArr = [
  {
    type: "symbol",
    icon: "icon-phone",
    title: "咨询热线",
    txt: "4009-202-898",
    size: {
      fontSize: 18
    }
  },
  {
    type: "txt",
    icon: "mail",
    title: "联系邮箱",
    txt: "gc_support@personalbio.cn",
    size: {
      fontSize: 16
    }
  },
  {
    type: "img",
    icon: "scan",
    title: "扫码关注",
    size: {
      fontSize: 16
    }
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
  metagenome: "/analysis/metagenome"
};

const singleCube = [
  {
    id: "2",
    route: "/chart/HighBoxplot",
    style: {},
    img: require("./../image/2.gif"),
    transform: "rotateY(90deg) translateZ(-300px)"
  },
  {
    id: "3",
    route: "/chart/ComDensityPlot",
    style: {},
    img: require("./../image/3.gif"),
    transform: "rotateY(-90deg) translateZ(-300px)"
  },
  {
    id: "4",
    route: "/chart/InteStripBarplot",
    style: {},
    img: require("./../image/4.svg"),
    transform: "rotateY(180deg) translateZ(-400px)"
  },
  {
    id: "5",
    route: "/chart/ErrorBarplot",
    style: {},
    img: require("./../image/5.gif"),
    transform: "rotateX(90deg) translateZ(-170px)"
  },
  {
    id: "6",
    route: "/chart/CorPlot",
    style: {},
    img: require("./../image/6.jpg"),
    transform: "rotateX(-90deg) translateZ(-190px)"
  },
  {
    id: "7",
    route: "/chart/RDA",
    style: { visibility: "hidden" },
    img: require("./../image/7.jpg"),
    transform: "rotateY(180deg) translateZ(305px)"
  }
];
const moreCube = [
  {
    alt: "7",
    img: require("./../image/7.jpg"),
    transform: "translateY(-60px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "2",
    img: require("./../image/2.gif"),
    transform:
      "translateX(-145px) translateY(-60px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "6",
    img: require("./../image/6.jpg"),
    transform:
      "translateX(145px) translateY(-60px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "4",
    img: require("./../image/4.svg"),
    transform: "translateY(50px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "5",
    img: require("./../image/5.gif"),
    transform:
      "translateX(-145px) translateY(50px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "3",
    img: require("./../image/3.gif"),
    transform:
      "translateX(145px) translateY(50px) translateZ(-340px) scale(0.5)"
  }
];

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
      rightLoopCarousel
    };
  }
  componentDidMount() {
    $(".carousel0").css("z-index", "99");
    // homeScreen();

    let { left, leftLoopCarousel, right, rightLoopCarousel } = this.state;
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
    }, 5);

    timer2 = setInterval(() => {
      right += 1;
      if (right > 334) {
        right = 0;
        let first = rightLoopCarousel.splice(4, 1);
        rightLoopCarousel.unshift(...first);
        console.log(first);
      }
      this.setState({
        right,
        rightLoopCarousel
      });
    }, 5);
  }

  componentWillUnmount() {
    clearInterval(timer);
    clearInterval(timer2);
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

  pausedCarousel = () => {
    clearInterval(timer);
    clearInterval(timer2);
  };

  render() {
    const {
      checked,
      productList,
      left,
      leftLoopCarousel,
      right,
      rightLoopCarousel
    } = this.state;
    return (
      <div className="home">
        {/* 头部导航栏 */}
        <header className="h-header-box"></header>
        <section className="h-section-part1">
          <div className="h-carousel-box">
            <Carousel autoplay effect="fade" className="h-carousel">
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
                  <img src={require("../image/analysis.png")} />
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
                  <img src={require("../image/map.png")} />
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
                  <img src={require("../image/college.png")} />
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
          <div className="h-section-part2-title">云分析</div>
          <div className="h-section-part2-subtitle">
            更简单的数据分析，让数据信息精彩呈现
          </div>
          <div className="h-section-part2-analyse">
            <ul>
              {productList.map((item, index) => (
                <li
                  key={item.title}
                  className={item.checked ? "checkedActive" : ""}
                  onClick={() => this.clickList(index)}
                >
                  {item.title}
                </li>
              ))}
              <li>更多产品分析 →</li>
            </ul>
            <div className="section-part2-analyse-details">123</div>
          </div>
          <div className="h-section-part2-subtitle">
            对云分析产品优势进行展示
          </div>
          <div className="analyse-advantage-show"></div>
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
              <ul style={{ position: "relative", right: -right }}>
                {rightLoopCarousel.map((item) => (
                  <li key={item} onClick={this.pausedCarousel}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <button
            className="section-part2-viewmore-button"
            onClick={() => this.goChart("chart")}
          >
            查看更多图表
          </button>
          <div className="h-section-part2-title">云学院</div>
          <div className="h-section-part2-subtitle">
            多样化的在线知识，让学识技能更加精进
          </div>
          <div className="h-section-part2-college"></div>

          <button
            className="section-part2-viewmore-button"
            onClick={() => this.goChart("cloudClassroom")}
          >
            查看更多视频
          </button>
        </section>

        <section className="h-section-part3">
          <div className="section-part3-user-distribution">
            <div className="h-section-part3-map"></div>
            <div className="h-section-part3-mapdata">
              <ul>
                <li>
                  <div className="h-section-mapdata-txt">云分析作业量</div>
                  <div className="h-section-mapdata-data">
                    <span>200000</span>个
                  </div>
                </li>
                <li>
                  <div className="h-section-mapdata-txt">云图汇作业量</div>
                  <div className="h-section-mapdata-data">
                    <span>200000</span>个
                  </div>
                </li>
                <li>
                  <div className="h-section-mapdata-txt">云学院观看量</div>
                  <div className="h-section-mapdata-data">
                    <span>200000</span>个
                  </div>
                </li>
                <li>
                  <div className="h-section-mapdata-txt">云平台访问量</div>
                  <div className="h-section-mapdata-data">
                    <span>200000</span>个
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div className="section-part3-user-login">
            <div className="section-part3-login-txt">
              立即注册,即可免费试用100+款专业小工具,开启您的绘图之旅！
            </div>
            <button className="section-part3-login-button">立即加入</button>
          </div>
        </section>

        <aside className="h-modules-consult">
          <Popover
            placement="left"
            content={
              <ul className="home-modules-consult-phone">
                <li>
                  <div className="icon-phone-box">
                    <IconFont icon="icon-phone" style={{ fontSize: 22 }} />
                  </div>
                  <div className="consult-phone-box">
                    联系电话
                    <br />
                    4009-202-898
                  </div>
                </li>
                <li>
                  <div className="icon-phone-box">
                    <IconFont
                      icon="icon-message_linear1"
                      style={{ fontSize: 22 }}
                    />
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
              <IconFont icon="icon-phone" style={{ fontSize: 22 }} />
            </div>
          </Popover>
          <Popover
            placement="left"
            style={{ height: 234 }}
            content="信息反馈与建议"
          >
            <div className="icon-customer_service-box">
              <IconFont icon="icon-fankui" style={{ fontSize: 22 }} />
            </div>
          </Popover>
          <Popover placement="left" style={{ height: 234 }}>
            <div className="icon-customer_service-box">
              <IconFont icon="icon-saoma" style={{ fontSize: 22 }} />
            </div>
          </Popover>
          <a href="#top">
            <div className="icon-customer_service-top">
              <IconFont icon="icon-fanhui" style={{ fontSize: 22 }} />
            </div>
          </a>
        </aside>

        <footer className="h-footer-box">
          <div className="h-footer-content">
            <div className="h-footer-title">热门产品</div>
            <ul>
              <li>微生物多样性分析</li>
              <li>真核有参转录组分析</li>
              <li>BSA性状定位</li>
              <li>单细胞浏览器</li>
              <li>宏基因组分析</li>
            </ul>
          </div>

          <div className="h-footer-content">
            <div className="h-footer-title">热门图表</div>
            <ul>
              <li>关联热图</li>
              <li>差异检验箱线图</li>
              <li>RDA冗余分析</li>
              <li>热图</li>
              <li>柱状图</li>
            </ul>
          </div>

          <div className="h-footer-content">
            <div className="h-footer-title">关于我们</div>
            <ul>
              <li>基因云简介</li>
              <li>使用指南</li>
              <li>意见反馈</li>
            </ul>
          </div>

          <div className="h-footer-content">
            <div className="h-footer-title">友情链接</div>
            <ul>
              <li>派森诺生物</li>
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
                <div className="h-footer-contact-picture"></div>
                <div className="h-footer-contact-name">基因云公众号</div>
              </div>
              <div>
                <div className="h-footer-contact-picture"></div>
                <div className="h-footer-contact-name">派森诺生物</div>
              </div>
            </div>
          </div>
        </footer>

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
      </div>
    );
  }
}

export default HomePage;
