import React, { Component } from "react";
import { history } from "../../../App";
import { handleFetchGet } from "../../../request/request";
import api from "../../../fetch/fetch";
import "../../../style/chartOverview";
import "../../../style/analysisProcess";

export default class AnalysisProcess extends Component {
  state = {
    analysis: []
  };
  componentDidMount() {
    handleFetchGet(api.recommon)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            analysis: [...res.data.data_list]
          });
        }
      })
      .catch(err => {});
  }

  goAnalysis = () => {
    history.push("/analysis/diversityAnalysis");
  };
  render() {
    return (
      <div className="analysis-process drawtool-container-body">
        <div className="title">
          <span className="title-item1">应用中心</span>
          <span className="title-item2">/</span>
          <span className="title-item3">分析流程</span>
        </div>
        <div className="content drawtool-container">
          <ul className="list clear">
            {this.state.analysis.map((val, index) => (
              <li
                className="fl"
                key={val.analysis_apply_name + index}
                onClick={() => this.goAnalysis()}
              >
                <div className="flex">
                  <div className="left">
                    <img
                      src={val.applysis_apply_pngpath}
                      alt="图片"
                      className="left-item left-item--img"
                    />
                  </div>
                  <div className="right">
                    <div className="right-item1">{val.analysis_apply_name}</div>
                    <div className="right-item2">
                      {val.analysis_apply_description}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
}
