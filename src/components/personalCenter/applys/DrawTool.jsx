import React, { Component } from "react";
import { history } from "../../../App";
import { handleFetchGet } from "../../../request/request";
import api from "../../../fetch/fetch";
import "../../../style/chartOverview";
import "../../../style/analysisProcess";

class DrawTool extends Component {
  constructor(props) {
    super(props);
    this.state = {
      data: []
    };
  }

  componentDidMount() {
    handleFetchGet(api.showplottool)
      .then(res => {
        if (res.status === 200) {
          this.setState({
            data: res.data
          });
        }
      })
      .catch(err => {});
  }

  goChart = val => {
    history.push({
      pathname: "/chart/" + val.plot_en_name
    });
  };
  render() {
    return (
      <div className="draw-tool drawtool-container-body">
        <div className="title">
          <span className="title-item1">应用中心</span>
          <span className="title-item2">/</span>
          <span className="title-item3">绘图工具</span>
        </div>
        <div className="content drawtool-container">
          <ul className="list clear">
            {this.state.data.map(val => (
              <li
                className="fl"
                key={val.plot_en_name}
                onClick={() => this.goChart(val)}
              >
                <div className="flex">
                  <div className="left">
                    <div className={`left-item ${val.plot_en_name}`}></div>
                  </div>
                  <div className="right">
                    <div className="right-item1">{val.plot_name}</div>
                    <div className="right-item2">{val.plot_instro}</div>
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

export default DrawTool;
