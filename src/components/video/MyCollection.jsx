import React, { PureComponent, Component, Fragment } from "react";
import { Checkbox } from "antd";
import { IconFont } from "../common/IconFontComponent";
import MyCollectionComponent from "./MyCollectionComponent";
import { history } from "../../App";
import "../../style/myCollection";
export default class MyCollection extends Component {
  state = {
    arr: [
      {
        checked: false
      },
      {
        checked: false
      }
    ]
  };
  goRoute = () => {
    history.push({
      pathname: "/cloudClassroom/video"
    });
  };

  singleDel = index => {
    let { arr } = this.state;
    arr.filter((item, i) => i !== index);
    this.setState({
      arr
    });
  };

  allDel = () => {
    let { arr } = this.state;
    arr.filter((item, index) => item.checked !== true);
    this.setState({
      arr
    });
  };

  render() {
    return (
      <Fragment>
        <MyCollectionComponent
          // arr={this.state.arr}
          type="collection"
          // route={this.goRoute}
          // singleDel={this.singleDel}
        />
      </Fragment>
    );
  }
}
