import React, { Component } from "react";
import { Router, Route, Switch, Redirect } from "react-router-dom";
import { message } from "antd";
import { createBrowserHistory } from "history";
import HomePage from "./containers/HomePage";
import LoginContainer from "./containers/LoginContainer";
import RegisterContainer from "./containers/RegisterContainer";
import SportContainer from "./containers/NotFoundPage";
import BackendContainer from "./containers/BackendContainer";
import ChartOverviewContainer from "./containers/ChartOverviewContainer";
import AnalysisContainer from "./containers/AnalysisContainer";
import AnalysisProcessContainer from "./containers/AnalysisProcessContainer";
import TranscriptomeProcessContainer from "./containers/TranscriptomeProcessContainer";
import CloudClassromContainer from "./containers/CloudClassromContainer";
import RetrievePasswordContainer from "./containers/RetrievePasswordContainer";
import PrintPreview from "./components/analysisProcess/PrintPreview";
import TransPrintPreview from "./components/transcriptomeProcess/TransPrintPreview";
import ProjectManageContainer from "./containers/ProjectManageContainer";
import VideoContainer from "./containers/VideoContainer";
import "./style/base";
import "./style/appendixPage";
import { Provider } from "react-redux";
import store from "./redux/config/Store";
import { baiduTongji } from "./utils/baiduStatistics";

export const history = createBrowserHistory();
message.config({
  top: 100
});

// 页面刷新操作，防止store 数据丢失
window.onbeforeunload = function () {
  if (window.event === undefined) {
    return;
  } else {
    var n = window.event.screenX - window.screenLeft;
    var b = n > document.documentElement.scrollWidth - 20;
    if ((b && window.event.clientY < 0) || window.event.altKey) {
      // 这是一个关闭操作而非刷新
      // window.event.returnValue = "";
      //此处放你想要操作的代码
    } else {
      // 这是一个刷新操作而非关闭
      sessionStorage.setItem(
        "template_store",
        JSON.stringify(store.getState())
      );
    }
  }
};
const pathArr = [
  "/home",
  "/chart/",
  "/analysis/diversityAnalysis",
  "/cloudClassroom",
  "/project/overview",
  "/backend/overviewInfo"
];
class App extends Component {
  componentDidMount() {
    history.listen(location => {
      // https://www.genescloud.cn/home
      // https://www.genescloud.cn/chart/
      // https://www.genescloud.cn/analysis/diversityAnalysis
      // https://www.genescloud.cn/cloudClassroom
      // https://www.genescloud.cn/project/overview
      // https://www.genescloud.cn/backend/overviewInfo
      if (
        process.env.NODE_ENV === "production" &&
        window.location.origin === "https://www.genescloud.cn:9090" &&
        pathArr.indexOf(location.pathname) != -1
      ) {
        const _hmt = window._hmt || [];
        _hmt.push(["_trackPageview", location.pathname]);
        baiduTongji();
      }
    });
  }
  render() {
    return (
      <Provider store={store}>
        <Router history={history}>
          <Switch>
            <Route path="/home" component={HomePage} />
            <Route path="/cloudClassroom" component={CloudClassromContainer} />
            <Route path="/printPreview" component={PrintPreview} />
            <Route path="/transPrintPreview" component={TransPrintPreview} />
            <Route
              path="/analysisProcess"
              component={AnalysisProcessContainer}
            />
            <Route
              path="/transcriptomeProcess"
              component={TranscriptomeProcessContainer}
            />
            <Route path="/analysis" component={AnalysisContainer} />
            <Route path="/backend" component={BackendContainer} />
            <Route path="/chart" component={ChartOverviewContainer} />
            <Route path="/login" component={LoginContainer} />
            <Route path="/register" component={RegisterContainer} />
            <Route
              path="/retrievepassword"
              component={RetrievePasswordContainer}
            />
            <Route path="/project" component={ProjectManageContainer} />
            <Route path="/video" component={VideoContainer} />
            {/* <Route path="/UpdateSuccess" component={UpdateSuccess} /> */}
            <Route path="/sportContainer" component={SportContainer} />
            <Redirect to="/home" />
          </Switch>
        </Router>
      </Provider>
    );
  }
}

export default App;
