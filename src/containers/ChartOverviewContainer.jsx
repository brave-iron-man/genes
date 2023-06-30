import React, { Component } from "react";
import HeaderNavBar from "@/components/common/HeaderNavBar";
import LeftNavChart from "../components/common/LeftNavChart";
import CloudFile from "../components/common/CloudFile";
import Loginpopup from "../components/common/Loginpopup";
import { asyncComponent } from "../components/AsyncComponent";
import ChartRouter from "../routers/ChartRouter";
import { methodsContext } from "./methodsContext";
import { connect } from "react-redux";
import { showPlotTool } from "@redux/actions";
import { bindActionCreators } from "redux";
import { storageFn } from "../utils/utils";
import LeftFloatBox from "./../components/common/LeftFloatBox";
import { HomeConsult } from "../components/common/plotCommon/PlotComponent";
import { handleFetchGet } from "../request/request";
import "../style/colpick.less";
import "jquery-colpick";
import "../utils/jquery.PrintArea.js";
import "../style/backendContainer";
import "../style/plotCommon";

class ChartOverviewContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      plotData: [],
      cloudState: false,
      visibleState: false,
      plotImg: "",
      zoomIn: false,
      fileType: "",
      backTop: false,
      floatState: false
    };
  }

  componentDidMount() {
    this.getAllChart();
    this.props.history.listen(route => {
      this.floatReload(route.pathname);
    });
    this.floatReload(location.pathname);
  }

  floatReload = pathname => {
    this.setState({
      floatState: pathname === "/chart/ChartOverview" ? false : true
    });
  };

  getAllChart = () => {
    const plots = require.context("@/components/plot", true, /^(.*\.jsx)$/);
    console.log(plots.keys())
    handleFetchGet("/plottool/plottool_overview").then(res => {
      if (res.data.code == 2000) {
        this.setState({
          plotData: res.data.plottools
        });
        let menuData = [
          {
            path: `/chart/ChartOverview`,
            component: asyncComponent(() =>
              import(`../components/plot/ChartOverview`)
            )
          }
        ];
        let data = [
          {
            activity_name: "限时免费",
            plot_en_name: "InterRDAPlot",
            plot_name: "交互冗余分析",
            tool_type: "降维分析",
            yunbei: 0,
          },
          ...res.data.plottools
        ]
        data.forEach(item => {
          menuData.push({
            ...item,
            path: `/chart/${item.plot_en_name}`,
            component: asyncComponent(() =>
              import(`../components/plot/${item.plot_en_name}`)
            )
          });
        });
        this.props.showPlotToolAction(menuData);
      }
    });
  };

  //显示隐藏云端文件
  cloudFn = (index, type) => {
    if (!storageFn("token")) return;
    this.setState(() => ({
      fileType: type ? type : "",
      cloudState: index ? true : false
    }));
  };

  // 显示隐藏弹出框
  showPopupFn = index => {
    this.setState({
      visibleState: index ? true : false
    });
  };

  // 放大图片方法
  zoomInFn = (index, img) => {
    if (index === 1) {
      this.setState({
        plotImg: img
      });
    } else {
      this.setState({
        zoomIn: true
      });
    }
  };

  // 图片缩小
  zoomOut = () => {
    this.setState({
      zoomIn: false
    });
  };

  render() {
    const {
      zoomIn,
      backTop,
      plotImg,
      fileType,
      plotData,
      cloudState,
      visibleState,
      floatState
    } = this.state;
    return (
      <div
        style={{ background: "rgba(245, 245, 245, 1)" }}
        className="chart-overview-wrap"
      >
        {/* <LeftFloatBox
          backTopScroll={backTop}
          qrcode={floatState}
          telphone={floatState}
          backTop={floatState}
          subFeedbackStyle={{ fontSize: floatState ? 24 : 30 }}
          feedbackStyle={{
            width: floatState ? 40 : 48,
            height: floatState ? 40 : 48,
            background: floatState ? "#F5F5F5" : "#fff",
            color: floatState ? "#53A9FF" : "#999"
          }}
          fdTooltipStyle={{
            right: floatState ? 44 : 51
          }}
          boxStyle={{
            zIndex: 11,
            bottom: floatState ? 120 : 150
          }}
        /> */}
        <HomeConsult
          consultBox={{ right: 0, zIndex: 11, top: floatState ? "80%" : "70%" }}
          qrcode={floatState}
          telphone={floatState}
        />
        <HeaderNavBar background="black" width="100%" />
        <div className="left-nav-box">
          {plotData.length ? (
            <LeftNavChart props={this.props} data={plotData} />
          ) : null}
        </div>
        <methodsContext.Provider
          value={{
            args: {
              cloudFile: this.cloudFn,
              showPopup: this.showPopupFn,
              zoomInFn: this.zoomInFn,
              path: fileType
            }
          }}
        >
          <ChartRouter />
        </methodsContext.Provider>
        {cloudState ? (
          <CloudFile type={fileType} cloudFile={this.cloudFn} />
        ) : null}
        {visibleState ? <Loginpopup showPopup={this.showPopupFn} /> : null}
        <div
          onClick={this.zoomOut}
          className={`zoom-in${zoomIn ? " show" : " hide"}`}
        >
          <img src={plotImg} />
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    data: state.menuData.data || []
  };
};

const mapDispatchToProps = dispatch => {
  return {
    showPlotToolAction: bindActionCreators(showPlotTool, dispatch)
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(ChartOverviewContainer);
