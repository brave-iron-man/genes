import React, { Component } from "react";
import { history } from "../App";
import { Carousel, Popover, Icon, Modal, Button } from "antd";
import {
  IconFont,
  IconFontSymbol
} from "../components/common/IconFontComponent";
import HomeNav from "../components/home/HomeNav";
import HeaderNavBar from "@component/common/HeaderNavBar";
import { homeScreen } from "../utils/utils";
import $ from "jquery";
import "../style/home";
const new_project = require("../image/new-project.png");

const productList = [
  "微生物群落多样性组成谱分析",
  "真核有参转录组分析",
  "真核有参转录组分析",
  "单细胞浏览器",
  "微生物宏基因组分析",
  "更多产品分析 →"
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

class HomePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false
    };
  }
  componentDidMount() {
    $(".carousel0").css("z-index", "99");
    // homeScreen();
  }

  // 去图表总览
  goChart = value => {
    history.push(routeObj[value]);
  };

  //按钮可以显示hover效果
  afterChange = index => {
    $(".carousel0, .carousel1,.carousel2").css("z-index", "1");
    $(".carousel" + index).css("z-index", "99");
  };

  buttonClick = route => {
    history.push(route);
  };

  render() {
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
              {productList.map(item => (
                <li>{item}</li> //默认选中第一个 还没做
              ))}
            </ul>
            <div></div>
          </div>
          <div className="h-section-part2-subtitle">
            对云分析产品优势进行展示
          </div>
          <div className="analyse-advantage-show"></div>
        </section>
      </div>
    );
  }
}

export default HomePage;
