import React, { PureComponent, Component, Fragment } from "react";
import { Checkbox } from "antd";
import MyCollectionComponent from "./MyCollectionComponent";
import { IconFont } from "../common/IconFontComponent";
import { history } from "../../App";
import "../../style/myCollection";
export default class MyCollection extends Component {
  // state = {
  //   arr: [
  //     {
  //       checked: false
  //     },
  //     {
  //       checked: false
  //     }
  //   ]
  // };
  // goRoute = () => {
  //   history.push({
  //     pathname: "/cloudClassroom/video"
  //   });
  // };
  // singleDel = index => {
  //   let { arr } = this.state;
  //   arr.filter((item, i) => i !== index);
  //   this.setState({
  //     arr
  //   });
  // };
  // allDel = () => {
  //   let { arr } = this.state;
  //   arr.filter((item, index) => item.checked !== true);
  //   this.setState({
  //     arr
  //   });
  // };
  render() {
    return (
      <Fragment>
        <MyCollectionComponent
        // route={this.goRoute}
        // arr={this.state.arr}
        // singleDel={this.singleDel}
        />
      </Fragment>
    );
  }
}
